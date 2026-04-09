import { useState } from 'react';
import { Upload, Link, Code, Send, Loader2, CheckCircle2, XCircle, Trophy, AlertCircle, Sparkles, FolderGit2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ProjectSubmission({ project, onSubmit, isSubmitting }) {
  const [formData, setFormData] = useState({
    description: '',
    content: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    // Basic validation
    if (!formData.content) return;

    // Use project defaults and user description
    const submissionData = {
      projectTitle: project.title,
      skillDomain: project.skillDomain || 'General',
      techStack: project.techStack || [],
      features: project.requirements || [],
      difficulty: project.difficulty || 'Intermediate',
      description: project.description, // Keep the original description as 'description'
      userNotes: formData.description,   // Send user's notes separately
      content: formData.content,
      submissionType: 'url'
    };

    onSubmit(submissionData);
  };

  const isValid = formData.content;

  return (
    <div className="rounded-xl border bg-card/50 backdrop-blur-sm p-8 space-y-8 shadow-xl">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6 rounded-2xl border border-primary/10">
        <div className="relative z-10 flex items-start gap-4">
          <div className="p-3 bg-primary/10 rounded-xl">
            <FolderGit2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-foreground mb-2">Assigned Project</h3>
            <p className="text-muted-foreground leading-relaxed">
              Complete this project to demonstrate your mastery of the skill.
            </p>
          </div>
        </div>
        {/* Decorative element */}
        <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Project Details Section (Assigned by System) */}
      <div className="grid gap-6 p-6 bg-muted/30 rounded-2xl border border-border/50">
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Project Title</h4>
            <p className="text-xl font-bold text-foreground">{project?.title || 'Skill Navigation Project'}</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Objective</h4>
            <p className="text-muted-foreground leading-relaxed italic">
              "{project?.description || 'Build a project that demonstrates your understanding of the learned concepts.'}"
            </p>
          </div>

          {project?.requirements && project.requirements.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Key Requirements</h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {project.requirements.map((req, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-foreground/80 bg-background/50 p-3 rounded-lg border border-border/40">
                    <div className="h-2 w-2 rounded-full bg-primary/60" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* User Description Field */}
        <div className="grid gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <Label htmlFor="description" className="text-base font-semibold">About Your Implementation</Label>
          </div>
          <Textarea
            id="description"
            name="description"
            placeholder="Describe how you built this project, the challenges you faced, and the solutions you implemented..."
            className="h-32 bg-background/50 border-border/60 focus:ring-primary/20 transition-all resize-none"
            value={formData.description}
            onChange={handleInputChange}
          />
        </div>

        {/* GitHub Link Field */}
        <div className="grid gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link className="h-4 w-4 text-primary" />
              <Label htmlFor="content" className="text-base font-semibold">GitHub Repository URL</Label>
            </div>
            <span className="text-[10px] uppercase font-bold text-primary/70 bg-primary/10 px-2 py-0.5 rounded tracking-tighter">Required</span>
          </div>
          <Input
            id="content"
            name="content"
            type="url"
            placeholder="https://github.com/username/your-awesome-project"
            className="h-12 bg-background/50 border-border/60 focus:ring-primary/20 transition-all"
            value={formData.content}
            onChange={handleInputChange}
          />
          <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
            <AlertCircle className="h-3 w-3" />
            AI will automatically analyze your repository content to calculate an accurate score.
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <Button
        className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
        onClick={handleSubmit}
        disabled={!isValid || isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 mr-3 animate-spin" />
            <span className="animate-pulse">AI is Analyzing Your Codebase...</span>
          </>
        ) : (
          <>
            <Send className="h-5 w-5 mr-3" />
            Submit for AI Evaluation
          </>
        )}
      </Button>
    </div>
  );
}

export function ProjectResult({ result, onContinue, onRetry }) {
  const passed = result.passed;
  const detailedScore = result.detailedScore || {};

  return (
    <div className="rounded-2xl border bg-card/60 backdrop-blur-md p-8 space-y-10 shadow-2xl relative overflow-hidden">
      {/* Background Decorative Gradient */}
      <div className={cn(
        "absolute top-0 left-0 w-full h-2",
        passed ? "bg-emerald-500" : "bg-amber-500"
      )} />

      {/* Score Header */}
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div className={cn(
            "relative p-1 rounded-full",
            passed ? "bg-emerald-500/10" : "bg-amber-500/10"
          )}>
            <div className={cn(
              "w-40 h-40 rounded-full flex flex-col items-center justify-center border-4 shadow-inner",
              passed ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"
            )}>
              <span className={cn("text-6xl font-black tracking-tighter", passed ? "text-emerald-700" : "text-amber-700")}>
                {result.score}
              </span>
              <span className="text-muted-foreground text-xs uppercase font-bold tracking-widest mt-[-4px]">Score</span>
            </div>

            {/* Achievement Badge */}
            <div className={cn(
              "absolute -bottom-2 -right-2 px-4 py-1.5 rounded-full text-xs font-bold shadow-lg border-2",
              passed ? "bg-emerald-500 border-emerald-400 text-white" : "bg-amber-500 border-amber-400 text-white"
            )}>
              {result.roadmapLevel || (passed ? "MASTERED" : "LEARNING")}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-black text-foreground">
            {passed ? "Extraordinary Work!" : "A Solid Effort!"}
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto leading-relaxed">
            {result.feedback?.summary}
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-4 bg-muted/20 p-6 rounded-2xl border border-border/50">
        <div className="text-center space-y-1">
          <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Human Accuracy</div>
          <div className="text-3xl font-bold text-emerald-600 flex items-center justify-center gap-1">
            {result.humanProbability || 0}%
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>
        <div className="text-center space-y-1 border-l border-border/50">
          <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">AI Patterns</div>
          <div className="text-3xl font-bold text-amber-600 flex items-center justify-center gap-1">
            {result.aiProbability || 0}%
            <AlertCircle className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Detailed Score Breakdown */}
      {result.detailedScore && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <ScoreItem label="Relevance" value={detailedScore.skillRelevance} max={25} />
          <ScoreItem label="Tech Stack" value={detailedScore.techStack} max={20} />
          <ScoreItem label="Features" value={detailedScore.features} max={25} />
          <ScoreItem label="Complexity" value={detailedScore.complexity} max={20} />
          <ScoreItem label="Value" value={detailedScore.realWorldValue} max={10} />
        </div>
      )}

      {/* Insights Section */}
      <div className="grid md:grid-cols-2 gap-8 pt-4">
        {/* Strengths */}
        {result.feedback?.strengths?.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-bold text-emerald-700 flex items-center gap-2 text-sm uppercase tracking-wider">
              <span className="p-1.5 bg-emerald-100 rounded-lg"><Trophy className="h-4 w-4" /></span>
              Winning Traits
            </h4>
            <div className="space-y-2">
              {result.feedback.strengths.map((s, i) => (
                <div key={i} className="group relative flex items-start gap-3 bg-emerald-50/40 p-3 rounded-xl border border-emerald-100/50 hover:bg-emerald-50/60 transition-colors">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  <p className="text-sm text-emerald-900 leading-tight font-medium">{s}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Growth Areas */}
        {(result.feedback?.improvements?.length > 0 || result.feedback?.weaknesses?.length > 0) && (
          <div className="space-y-4">
            <h4 className="font-bold text-amber-700 flex items-center gap-2 text-sm uppercase tracking-wider">
              <span className="p-1.5 bg-amber-100 rounded-lg"><Sparkles className="h-4 w-4" /></span>
              Growth Path
            </h4>
            <div className="space-y-2">
              {[...(result.feedback.weaknesses || []), ...(result.feedback.improvements || [])].map((s, i) => (
                <div key={i} className="group relative flex items-start gap-3 bg-amber-50/40 p-3 rounded-xl border border-amber-100/50 hover:bg-amber-50/60 transition-colors">
                  <span className="text-amber-500 mt-0.5">•</span>
                  <p className="text-sm text-amber-900 leading-tight font-medium">{s}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Final Actions */}
      <div className="flex flex-col sm:flex-row gap-4 pt-6">
        {passed ? (
          <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]" onClick={onContinue}>
            Advance Your Roadmap
          </Button>
        ) : (
          <>
            <Button variant="outline" className="flex-1 h-14 rounded-2xl border-2 font-bold hover:bg-muted transition-all" onClick={onRetry}>
              Refine & Resubmit
            </Button>
            <Button className="flex-1 h-14 bg-primary text-primary-foreground font-bold rounded-2xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]" onClick={onContinue}>
              Deepen Concepts
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function ScoreItem({ label, value, max }) {
  const percentage = (value / max) * 100;
  return (
    <div className="space-y-2 text-center">
      <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter whitespace-nowrap">{label}</div>
      <div className="relative h-1 w-full bg-muted rounded-full overflow-hidden">
        <div
          className="absolute top-0 left-0 h-full bg-primary transition-all duration-1000 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="font-black text-lg tabular-nums">
        {value ?? 0}<span className="text-muted-foreground text-[10px] font-medium opacity-60">/{max}</span>
      </div>
    </div>
  );
}
