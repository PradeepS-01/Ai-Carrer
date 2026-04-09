import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { skillApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { ProgressCard } from '@/components/ProgressCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { BarChart3, Search, TrendingUp } from 'lucide-react';

export default function Progress() {
  const { user } = useAuth();
  const [progress, setProgress] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        if (!user || !user.id) {
          setError('Please login to view your progress');
          setIsLoading(false);
          return;
        }

        const data = await skillApi.getProgress(user.id);
        const progressData = data?.skillProgress || [];
        setProgress(Array.isArray(progressData) ? progressData : []);
      } catch (err) {
        console.error('Fetch progress error:', err);
        setError(err.message || 'Failed to load progress data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProgress();
  }, [user]);

  if (isLoading) {
    return (
      <main className="flex-1 flex items-center justify-center py-16">
        <LoadingSpinner size="lg" text="Loading your progress..." />
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 flex items-center justify-center py-16">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </main>
    );
  }

  // Calculate stats based on real data
  const totalSkillCount = progress.length;
  const totalMicroSkillsCompleted = progress.reduce((acc, skill) => {
    return acc + skill.subSkillsProgress.reduce((sAcc, sub) => sAcc + sub.microSkillsProgress.length, 0);
  }, 0);

  return (
    <main className="flex-1 py-6">
      <div className="container">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <BarChart3 className="h-4 w-4" />
            <span>Dashboard</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Your Progress
          </h1>
        </div>

        {progress.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16">
            <div className="inline-flex p-4 rounded-full bg-secondary mb-4">
              <TrendingUp className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">
              No Progress Yet
            </h2>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto text-sm">
              Start learning a new skill and your progress will appear here.
            </p>
            <Button asChild>
              <Link to="/">
                <Search className="h-4 w-4" />
                Search a Skill
              </Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="p-4 rounded-lg bg-card border border-border">
                <p className="text-2xl font-bold text-foreground">{totalSkillCount}</p>
                <p className="text-xs text-muted-foreground">Active Skills</p>
              </div>
              <div className="p-4 rounded-lg bg-card border border-border">
                <p className="text-2xl font-bold text-foreground">{totalMicroSkillsCompleted}</p>
                <p className="text-xs text-muted-foreground">Topics Mastered</p>
              </div>
            </div>

            {/* Progress Cards */}
            <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-6">
              {progress.map((p) => (
                <div key={p.skill} className="border rounded-lg bg-card overflow-hidden">
                  <div className="p-4 border-b bg-muted/40 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-lg">{p.skill}</h3>
                      <p className="text-xs text-muted-foreground">Last updated: {new Date(p.lastUpdated).toLocaleDateString()}</p>
                    </div>
                    {/* Overall progress bar could go here if we calculated total possible topics, but simplified for now */}
                  </div>
                  <div className="p-4 space-y-4">
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Completed Sub-Skills</h4>
                    {p.subSkillsProgress && p.subSkillsProgress.length > 0 ? (
                      <div className="grid gap-2">
                        {p.subSkillsProgress.map(sub => (
                          <div key={sub.subSkillId} className="flex items-center justify-between p-2 rounded bg-secondary/20 border">
                            <div className="flex flex-col">
                              <span className="font-medium text-sm">{sub.subSkillName || sub.subSkillId}</span>
                              <span className="text-xs text-muted-foreground">{sub.microSkillsProgress.length} topics completed</span>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">
                              {sub.microSkillsProgress.length}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No detailed progress recorded yet.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
