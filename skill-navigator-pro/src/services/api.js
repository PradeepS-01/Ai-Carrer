// API Service - Centralized API logic
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5007/api';

// Helper for API calls
const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers,
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

export const skillApi = {
  // Search for a skill and get basic roadmap (legacy)
  async searchSkill(skill) {
    return apiCall(`/skills/search?skill=${encodeURIComponent(skill)}`);
  },

  // Get user progress
  async getProgress(userId) {
    return apiCall(`/progress/${userId}`);
  },

  // Update skill progress
  async updateProgress(data) {
    return apiCall('/progress/update', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Generate learning content
  async generateLearningContent(skill, subSkill) {
    return apiCall('/learning/generate', {
      method: 'POST',
      body: JSON.stringify({ skill, subSkill }),
    });
  },

  // Update micro-skill progress
  async updateMicroSkillProgress(userId, skill, subSkillId, microSkillId, microSkillTitle) {
    return apiCall('/progress/update', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        skill,
        subSkillId,
        microSkillId,
        microSkillTitle
      }),
    });
  },
};

export const roadmapApi = {
  // Generate roadmap with sub-skills
  async generateRoadmap(skill) {
    return apiCall('/roadmap', {
      method: 'POST',
      body: JSON.stringify({ skill }),
    });
  },
};

export const microSkillsApi = {
  // Generate micro-skills for a sub-skill
  async getMicroSkills(skill, subSkill) {
    return apiCall('/micro-skills', {
      method: 'POST',
      body: JSON.stringify({ skill, subSkill }),
    });
  },
};

export const projectApi = {
  // Get project assignment for a sub-skill
  async getProject(subSkill) {
    return apiCall(`/project/${encodeURIComponent(subSkill)}`);
  },

  // Submit a project
  async submitProject(data) {
    const response = await apiCall('/project/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.submission;
  },

  // Generate project details
  async generateProjectDetails(skill, projectTitle, level) {
    return apiCall('/project/generate-details', {
      method: 'POST',
      body: JSON.stringify({ skill, projectTitle, level }),
    });
  },
};

export const progressApi = {
  // Update micro-skill completion
  async updateMicroSkillProgress(payload) {
    return apiCall('/progress/micro-skill', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Get user progress
  async getProgress(userId) {
    return apiCall(`/progress/${userId}`);
  },
};

export const authApi = {
  // Login
  async login(email, password) {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // Register
  async register(name, email, password) {
    return apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  // Get Profile
  async getProfile(userId) {
    return apiCall(`/auth/profile/${userId}`);
  },

  // Update Profile
  async updateProfile(userId, data) {
    return apiCall(`/auth/profile/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};
