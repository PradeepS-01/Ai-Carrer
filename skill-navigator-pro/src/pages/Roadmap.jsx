
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRoadmap } from '@/context/RoadmapContext';
import { useAuth } from '@/context/AuthContext';
import { RoadmapCard } from '@/components/RoadmapCard';
import { LearningSheet } from '@/components/LearningSheet';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { skillApi } from '@/services/api';
import { toast } from 'sonner';
import { ArrowLeft, Save, Brain, LayoutGrid, GitGraph } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ProjectSubmission, ProjectResult } from '@/components/ProjectSubmission';
import { projectApi } from '@/services/api';
import FlowchartRoadmap from '@/components/FlowchartRoadmap';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Roadmap() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { roadmapData } = useRoadmap();
  const [isSaving, setIsSaving] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [view, setView] = useState('flowchart'); // Default to wonderful flowchart!

  // Project State
  const [activeProject, setActiveProject] = useState(null);
  const [isProjectOpen, setIsProjectOpen] = useState(false);
  const [loadingProject, setLoadingProject] = useState(false);
  const [projectResult, setProjectResult] = useState(null);
  const [isSubmittingProject, setIsSubmittingProject] = useState(false);

  // Progress state for the current sub-skill
  const [subSkillProgress, setSubSkillProgress] = useState(null);

  const { completedTopics, toggleTopic, setCompletedTopics } = useRoadmap();

  useEffect(() => {
    const loadProgress = async () => {
      if (user?.id && roadmapData?.skill) {
        try {
          const data = await skillApi.getProgress(user.id);
          // The API returns { skillProgress: [...] }
          // We need to match the skill name loosely (case-insensitive)
          const currentSkillProgress = data.skillProgress?.find(
            sp => sp.skill.toLowerCase() === roadmapData.skill.toLowerCase()
          );

          if (currentSkillProgress?.completedTopics) {
            setCompletedTopics(new Set(currentSkillProgress.completedTopics));
          }
        } catch (error) {
          console.error("Failed to load existing progress:", error);
        }
      }
    };

    if (roadmapData) {
      loadProgress();
    } else {
      navigate('/');
    }
  }, [roadmapData, navigate, user, setCompletedTopics]);

  const fetchUpdatedProgress = async () => {
    // We already moved the main loading logic to the useEffect above
  };

  const handleSaveProgress = async () => {
    if (!user) {
      toast.error("Please login to save progress");
      return;
    }

    setIsSaving(true);
    try {
      await skillApi.updateProgress({
        userId: user.id,
        skill: roadmapData.skill, // Use the searched skill name
        domain: roadmapData.detectedDomain,
        completedTopics: Array.from(completedTopics),
        totalTopics: roadmapData.roadmap.reduce((acc, level) => acc + level.topics.length, 0)
      });
      toast.success("Progress saved successfully!");
    } catch (error) {
      console.error("Failed to save progress:", error);
      toast.error("Failed to save progress");
    } finally {
      setIsSaving(false);
    }
  };

  if (!roadmapData) {
    return null;
  }

  const handleTopicClick = (topic, level) => {
    // Determine a stable ID for the sub-skill (using name for now)
    const subSkillId = topic.toLowerCase().replace(/\s+/g, '-');

    setSelectedTopic({
      name: topic,
      level: level
    });

    // Check if we have progress for this specific sub-skill
    // This logic would need to check against the user's full progress list
    // For now we pass empty or whatever we have in local state if we were fetching it globally
    setSubSkillProgress(null);

    setIsSheetOpen(true);
  };

  const handleProjectClick = async (projectTitle, level) => {
    setLoadingProject(true);
    setIsProjectOpen(true);
    setProjectResult(null); // Reset previous results

    try {
      const data = await projectApi.generateProjectDetails(
        roadmapData.skill,
        projectTitle,
        level
      );
      setActiveProject(data.project);
    } catch (error) {
      console.error("Failed to load project:", error);
      toast.error("Failed to generate project details.");
      setIsProjectOpen(false);
    } finally {
      setLoadingProject(false);
    }
  };

  const handleProjectSubmit = async (submission) => {
    if (!user) {
      toast.error("Please login to submit projects");
      return;
    }

    setIsSubmittingProject(true);
    try {
      const result = await projectApi.submitProject({
        userId: user.id,
        skill: roadmapData.skill,
        subSkill: activeProject.title, // using title as subskill identifier for now
        ...submission,
        projectTitle: activeProject.title,
        skillDomain: roadmapData.detectedDomain,
        difficulty: activeProject.difficulty
      });
      setProjectResult(result);
      toast.success("Project submitted successfully!");
    } catch (error) {
      console.error("Project submission error:", error);
      toast.error("Failed to submit project.");
    } finally {
      setIsSubmittingProject(false);
    }
  };

  const completedCount = 0; // Placeholder until we integrate real total progress count if needed

  return (
    <main className="flex-1 py-6">
      <div className="container">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="mb-3 -ml-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Brain className="h-4 w-4" />
                <span>ML-Detected Domain</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground">
                {roadmapData.detectedDomain}
              </h1>
              <p className="text-sm text-muted-foreground">
                Searched: {roadmapData.skill}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Tabs value={view} onValueChange={setView} className="hidden sm:block">
                <TabsList>
                  <TabsTrigger value="flowchart" className="gap-2">
                    <GitGraph className="h-4 w-4" />
                    Flowchart
                  </TabsTrigger>
                  <TabsTrigger value="cards" className="gap-2">
                    <LayoutGrid className="h-4 w-4" />
                    Step-by-Step
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <Button onClick={handleSaveProgress} disabled={isSaving} className="gap-2 shadow-lg shadow-primary/10">
                {isSaving ? <LoadingSpinner size="sm" /> : <Save className="h-4 w-4" />}
                Save Progress
              </Button>
            </div>
          </div>
        </div>

        {/* Roadmap Display */}
        {view === 'flowchart' ? (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <FlowchartRoadmap
              roadmapData={roadmapData}
              completedTopics={completedTopics}
              onNodeClick={handleTopicClick}
            />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {roadmapData.roadmap.map((level, index) => (
              <RoadmapCard
                key={level.level}
                level={level}
                completedTopics={completedTopics}
                onToggleTopic={toggleTopic}
                onTopicClick={(topic) => handleTopicClick(topic, level.level)}
                onProjectClick={handleProjectClick}
                index={index}
              />
            ))}
          </div>
        )}

        {/* Learning Sheet */}
        <LearningSheet
          isOpen={isSheetOpen}
          onClose={() => setIsSheetOpen(false)}
          skill={roadmapData.skill}
          subSkill={selectedTopic}
          subSkillId={selectedTopic ? selectedTopic.name.toLowerCase().replace(/\s+/g, '-') : ''}
          initialProgress={subSkillProgress}
          onProgressUpdate={fetchUpdatedProgress}
        />

        {/* Project Modal */}
        <Dialog open={isProjectOpen} onOpenChange={setIsProjectOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogTitle>{activeProject?.title || "Project Assignment"}</DialogTitle>
            <DialogDescription>
              Complete the project details below to submit for AI evaluation.
            </DialogDescription>
            {loadingProject ? (
              <div className="flex flex-col items-center justify-center py-12">
                <LoadingSpinner size="lg" />
                <p className="mt-4 text-muted-foreground">Generating project assignment...</p>
              </div>
            ) : activeProject ? (
              projectResult ? (
                <ProjectResult
                  result={projectResult}
                  onRetry={() => setProjectResult(null)}
                  onContinue={() => setIsProjectOpen(false)}
                />
              ) : (
                <ProjectSubmission
                  project={activeProject}
                  onSubmit={handleProjectSubmit}
                  isSubmitting={isSubmittingProject}
                />
              )
            ) : (
              <div className="py-10 text-center text-muted-foreground">
                Failed to load project data.
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}

