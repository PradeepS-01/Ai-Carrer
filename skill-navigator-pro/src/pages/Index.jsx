import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useRoadmap } from '@/context/RoadmapContext';
import { useAuth } from '@/context/AuthContext';
import { roadmapApi, skillApi } from '@/services/api';
import { toast } from 'sonner';
import { Target, TrendingUp, Zap, CheckCircle2, ArrowRight, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

const features = [
  {
    icon: Target,
    title: 'Curated Roadmaps',
    description: 'Get structured learning paths for top technical skills',
  },
  {
    icon: TrendingUp,
    title: 'Track Progress',
    description: 'Monitor your journey with visual progress tracking',
  },
  {
    icon: Zap,
    title: 'Project Based',
    description: 'Practice with real-world projects and AI evaluation',
  },
];

const POPULAR_SKILLS = [
  { name: 'React', desc: 'Frontend Development', icon: '⚛️' },
  { name: 'Node.js', desc: 'Backend Development', icon: '🟢' },
  { name: 'Python', desc: 'Data & Scripting', icon: '🐍' },
  { name: 'TypeScript', desc: 'Static Typing', icon: '🟦' },
  { name: 'AWS Cloud', desc: 'Infrastructure', icon: '☁️' },
  { name: 'UI/UX Design', desc: 'Design Systems', icon: '🎨' }
];

export default function Index() {
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { setRoadmapData, clearCompleted } = useRoadmap();
  const { user } = useAuth();

  const [enrolledSkills, setEnrolledSkills] = useState([]);
  const [exploreSkills, setExploreSkills] = useState(POPULAR_SKILLS);

  useEffect(() => {
    if (user?.id) {
      fetchUserSkills();
    }
  }, [user]);

  const fetchUserSkills = async () => {
    try {
      const data = await skillApi.getProgress(user.id);
      const progressList = data.skillProgress || [];

      const validEnrolled = progressList.filter(s => s.skill && s.skill !== 'General');

      const enrichedEnrolled = validEnrolled.map(s => {
        const staticInfo = POPULAR_SKILLS.find(ps => ps.name.toLowerCase() === s.skill.toLowerCase());
        return {
          name: s.skill,
          desc: staticInfo?.desc || 'AI Generated Roadmap',
          icon: staticInfo?.icon || '🤖',
          completionPercentage: s.completionPercentage || 0,
          ...s
        };
      });

      const uniqueEnrolled = Array.from(new Set(enrichedEnrolled.map(s => s.skill.toLowerCase())))
        .map(lowName => enrichedEnrolled.find(s => s.skill.toLowerCase() === lowName));

      setEnrolledSkills(uniqueEnrolled);

      const enrolledNames = new Set(uniqueEnrolled.map(s => s.skill.toLowerCase()));
      const remaining = POPULAR_SKILLS.filter(s => !enrolledNames.has(s.name.toLowerCase()));
      setExploreSkills(remaining);

    } catch (error) {
      console.error("Failed to fetch user skills:", error);
    }
  };

  const handleSelectSkill = async (skill) => {
    if (!skill) return;
    setIsLoading(true);
    try {
      const data = await roadmapApi.generateRoadmap(skill);
      setRoadmapData(data);
      clearCompleted();
      navigate('/roadmap');
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to load roadmap. API quota might be limited.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleSelectSkill(searchQuery.trim());
    }
  };

  return (
    <main className="flex-1">
      {/* Hero / Main Selection Section */}
      <section className="py-20 lg:py-24 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
        </div>

        <div className="container px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h1 className="text-4xl md:text-7xl font-black tracking-tight text-foreground mb-6 leading-[1.1]">
              Generate Your <span className="text-primary bg-clip-text">AI Roadmap</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-medium">
              Simply type any skill you want to master, and our AI will build a personalized learning journey for you.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto group mb-12">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-blue-600/50 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative flex gap-2 p-2 bg-card border shadow-2xl rounded-2xl">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search any skill (e.g. Next.js, Rust, Docker...)"
                    className="h-14 pl-12 border-none bg-transparent text-lg focus-visible:ring-0 shadow-none font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="h-14 px-8 rounded-xl bg-primary hover:bg-primary/91 text-white font-bold group shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                >
                  <Sparkles className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                  Generate
                </Button>
              </div>

              {/* Quick Suggest Tags */}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mr-2 py-1.5">Try:</span>
                {['MERN Stack', 'GoLang', 'Cloud Architecture', 'DevOps', 'Data Science'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleSelectSkill(tag)}
                    className="text-xs font-bold px-3 py-1.5 rounded-full bg-secondary/50 hover:bg-primary/10 hover:text-primary border transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* Enrolled Skills Section */}
          {user && enrolledSkills.length > 0 && (
            <div className="max-w-5xl mx-auto mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center justify-between mb-8 border-b pb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-black tracking-tight">Your Active Specializations</h2>
                </div>
                <Badge variant="outline" className="font-bold">{enrolledSkills.length} Enrolled</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledSkills.map((skill) => (
                  <div
                    key={skill.skill}
                    onClick={() => handleSelectSkill(skill.skill)}
                    className="group bg-card/50 backdrop-blur-sm hover:bg-card cursor-pointer border-2 border-border/50 hover:border-primary/50 rounded-3xl p-6 transition-all hover:-translate-y-2 hover:shadow-2xl shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform shadow-inner">
                        {skill.icon}
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-primary">{skill.completionPercentage}%</div>
                        <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Mastery</div>
                      </div>
                    </div>
                    <h3 className="font-black text-xl capitalize mb-1">{skill.skill}</h3>
                    <p className="text-sm text-muted-foreground mb-6 font-medium line-clamp-1">{skill.desc}</p>

                    <div className="space-y-2">
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-1000 ease-out"
                          style={{ width: `${skill.completionPercentage}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        <span>Phase Explorer</span>
                        <span>Level: {skill.completionPercentage > 50 ? 'Intermediate' : 'Beginner'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Popular Skill Grid */}
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-black tracking-tight mb-2">Curated Industry Blueprints</h2>
              <p className="text-muted-foreground text-sm font-medium">One-click AI generation for standard tech stacks</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {exploreSkills.map((skill) => (
                <button
                  key={skill.name}
                  onClick={() => handleSelectSkill(skill.name)}
                  className="group relative flex flex-col items-center justify-center bg-card/40 hover:bg-card border rounded-3xl p-6 transition-all hover:border-primary/50 hover:shadow-2xl hover:-translate-y-2"
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Sparkles className="h-3 w-3 text-primary" />
                  </div>
                  <div className="text-4xl mb-4 group-hover:scale-125 transition-transform grayscale-[0.5] group-hover:grayscale-0 duration-300">
                    {skill.icon}
                  </div>
                  <h3 className="font-black text-xs tracking-tight uppercase group-hover:text-primary transition-colors">{skill.name}</h3>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Hero Mini Section / AI Stats */}
      <section className="py-12 bg-primary/5 border-y">
        <div className="container px-4">
          <div className="flex flex-wrap justify-center gap-12 md:gap-24 opacity-60">
            <div className="text-center">
              <div className="text-2xl font-black tracking-tighter">1,000+</div>
              <div className="text-[10px] font-bold uppercase tracking-widest">AI Roadmaps</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black tracking-tighter">50ms</div>
              <div className="text-[10px] font-bold uppercase tracking-widest">Avg Grid Generation</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black tracking-tighter">Infinite</div>
              <div className="text-[10px] font-bold uppercase tracking-widest">Skill Combinations</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border bg-muted/50">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-10">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group p-8 rounded-3xl bg-card border border-border/50 hover:border-primary/30 transition-all hover:shadow-xl"
              >
                <div className="inline-flex p-4 rounded-2xl bg-primary/10 mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-black text-xl text-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed font-medium">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Loading State */}
      {isLoading && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-md flex items-center justify-center z-50 animate-in fade-in duration-300">
          <div className="text-center">
            <div className="mb-6 relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
              <LoadingSpinner size="lg" />
            </div>
            <h3 className="text-2xl font-black mb-2">AI is Crafting Your Expertise</h3>
            <p className="text-muted-foreground animate-pulse font-medium">Scanning industry patterns & modern standards...</p>
          </div>
        </div>
      )}
    </main>
  );
}
