// GitHub Service - Interacts with GitHub API to fetch repository content

class GithubService {
    constructor() {
        this.token = process.env.GITHUB_TOKEN || null;
    }

    // Parse GitHub URL to get owner and repo
    parseUrl(url) {
        try {
            const regex = /github\.com\/([^/]+)\/([^/]+)/;
            const match = url.match(regex);
            if (match) {
                return {
                    owner: match[1],
                    repo: match[2].replace('.git', '')
                };
            }
            return null;
        } catch (error) {
            return null;
        }
    }

    // Get repository contents
    async getRepoContents(url) {
        const parsed = this.parseUrl(url);
        if (!parsed) return null;

        const { owner, repo } = parsed;
        const baseUrl = `https://api.github.com/repos/${owner}/${repo}/contents`;

        try {
            // 1. Get root directory
            const contents = await this.fetchGithub(baseUrl);
            if (!Array.isArray(contents)) return null;

            // 2. Filter for interesting files (README, source code etc.)
            const importantFiles = [];

            // Look for README
            const readme = contents.find(f => f.name.toLowerCase() === 'readme.md');
            if (readme) importantFiles.push(readme);

            // Look for package file
            const pkg = contents.find(f => ['package.json', 'requirements.txt', 'pom.xml', 'go.mod'].includes(f.name));
            if (pkg) importantFiles.push(pkg);

            // Look for source directory
            const srcDir = contents.find(f => ['src', 'lib', 'app'].includes(f.name.toLowerCase()) && f.type === 'dir');
            if (srcDir) {
                const srcContents = await this.fetchGithub(srcDir.url);
                if (Array.isArray(srcContents)) {
                    // Get up to 5 files from src
                    const files = srcContents.filter(f => f.type === 'file').slice(0, 5);
                    importantFiles.push(...files);
                }
            } else {
                // If no src, just get top level code files
                const codeFiles = contents.filter(f =>
                    f.type === 'file' &&
                    /\.(js|jsx|ts|tsx|py|java|go|cpp|c|h|cs|rb|php)$/.test(f.name)
                ).slice(0, 5);
                importantFiles.push(...codeFiles);
            }

            console.log(`Found ${importantFiles.length} interesting files: ${importantFiles.map(f => f.name).join(', ')}`);

            // 3. Fetch content of selected files
            const fileData = await Promise.all(
                importantFiles.map(async (file) => {
                    const content = await this.getFileContent(file.download_url);
                    return `\n--- File: ${file.path} ---\n${content}\n`;
                })
            );

            return fileData.join('\n');
        } catch (error) {
            console.error('GitHub fetch error:', error);
            return null;
        }
    }

    async getFileContent(downloadUrl) {
        try {
            const response = await fetch(downloadUrl);
            if (!response.ok) return '';
            const text = await response.text();
            // Cap file size at 10k chars to avoid token limits
            return text.slice(0, 10000);
        } catch (err) {
            return '';
        }
    }

    async fetchGithub(url) {
        const headers = {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'Skill-Navigator-AI'
        };

        if (this.token) {
            headers['Authorization'] = `token ${this.token}`;
        }

        const response = await fetch(url, { headers });
        if (!response.ok) {
            throw new Error(`GitHub API error: ${response.status}`);
        }
        return response.json();
    }
}

module.exports = new GithubService();
