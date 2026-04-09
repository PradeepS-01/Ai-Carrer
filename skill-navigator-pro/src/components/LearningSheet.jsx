import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Circle, ExternalLink, BookOpen, Code, Lightbulb, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { skillApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function LearningSheet({ isOpen, onClose, skill, subSkill, subSkillId, initialProgress, onProgressUpdate }) {
    const { user } = useAuth();
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [completedMicroSkills, setCompletedMicroSkills] = useState(new Set());
    const [selectedQuizOption, setSelectedQuizOption] = useState(null);
    const [quizStatus, setQuizStatus] = useState(null); // 'correct', 'incorrect'

    // Initialize completed skills from props
    useEffect(() => {
        if (initialProgress?.microSkillsProgress) {
            const completed = new Set(initialProgress.microSkillsProgress.map(m => m.microSkillId));
            setCompletedMicroSkills(completed);
        } else {
            setCompletedMicroSkills(new Set());
        }
    }, [initialProgress]);

    // Fetch content when sheet opens
    useEffect(() => {
        const fetchContent = async () => {
            if (!isOpen || !subSkill) return;

            setLoading(true);
            try {
                const data = await skillApi.generateLearningContent(skill, subSkill.name);
                setContent(data);
            } catch (error) {
                console.error("Failed to load learning content:", error);
                toast.error("Failed to generate learning guide. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchContent();
    }, [isOpen, skill, subSkill]);

    const handleToggleMicroSkill = (microSkill, index) => {
        const microSkillId = `${subSkillId}-ms-${index}`;
        const newCompleted = new Set(completedMicroSkills);
        if (newCompleted.has(microSkillId)) {
            // Optional: allow unchecking
            // newCompleted.delete(microSkillId);
        } else {
            newCompleted.add(microSkillId);
        }
        setCompletedMicroSkills(newCompleted);
    };

    const handleSaveProgress = async () => {
        // Removed as per request: progression is now quiz-based
    };

    const handleQuizSubmit = async () => {
        if (!content?.quiz) return;

        if (selectedQuizOption === content.quiz.correctAnswerIndex) {
            setQuizStatus('correct');
            toast.success("Correct! Unlocking next topic...");

            // Mark as completed in backend
            try {
                if (user) {
                    await skillApi.updateMicroSkillProgress(
                        user.id,
                        skill,
                        subSkillId,
                        `${subSkillId}-quiz`,
                        "Topic Mastery Quiz"
                    );
                    if (onProgressUpdate) onProgressUpdate();
                }
            } catch (err) {
                console.error("Failed to unlock next flow:", err);
            }
        } else {
            setQuizStatus('incorrect');
            toast.error("Incorrect answer. Try again!");
        }
    };

    const calculateProgress = () => {
        const items = content?.practice_exercises || content?.microSkills || [];
        if (!items.length) return 0;
        return Math.round((completedMicroSkills.size / items.length) * 100);
    };

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="w-full sm:max-w-xl md:max-w-2xl overflow-hidden flex flex-col p-0">
                <SheetHeader className="p-6 border-b">
                    <SheetTitle className="text-2xl flex items-center gap-2">
                        <BookOpen className="h-6 w-6 text-primary" />
                        {subSkill?.name}
                    </SheetTitle>
                    <SheetDescription>
                        {content?.definition || "Loading your personalized learning guide..."}
                    </SheetDescription>
                    {!loading && content && (
                        <div className="flex items-center gap-2 mt-4 text-sm">
                            <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary transition-all duration-500"
                                    style={{ width: `${quizStatus === 'correct' ? 100 : 0}%` }}
                                />
                            </div>
                            <span className="font-medium text-muted-foreground">
                                {quizStatus === 'correct' ? 'Topic Mastered' : 'Progress Locked (Complete Challenge)'}
                            </span>
                        </div>
                    )}
                </SheetHeader>

                <ScrollArea className="flex-1 p-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 space-y-4">
                            <LoadingSpinner size="lg" />
                            <p className="text-muted-foreground animate-pulse">
                                AI is crafting your learning guide...
                            </p>
                        </div>
                    ) : content ? (
                        <div className="space-y-8 pb-8">
                            {/* Definition & Usage */}
                            <section className="space-y-4">
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Definition</h3>
                                    <p className="text-muted-foreground">{content.definition}</p>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Why it is used?</h3>
                                    <p className="text-muted-foreground">{content.why_it_is_used}</p>
                                </div>
                            </section>

                            <Separator />

                            {/* Syntax & Code */}
                            <section className="space-y-4">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <Code className="h-5 w-5 text-blue-500" />
                                    Syntax & Example
                                </h3>

                                {content.syntax && (
                                    <div className="bg-muted/50 p-4 rounded-lg">
                                        <h4 className="text-sm font-medium mb-2 text-muted-foreground">Syntax</h4>
                                        <pre className="bg-slate-950 text-slate-50 p-3 rounded-md text-xs font-mono overflow-x-auto">
                                            <code>{content.syntax}</code>
                                        </pre>
                                    </div>
                                )}

                                {content.example_code && (
                                    <div className="bg-muted/50 p-4 rounded-lg">
                                        <h4 className="text-sm font-medium mb-2 text-muted-foreground">Example Code</h4>
                                        <pre className="bg-slate-950 text-slate-50 p-3 rounded-md text-xs font-mono overflow-x-auto">
                                            <code>{content.example_code}</code>
                                        </pre>
                                    </div>
                                )}
                            </section>

                            <Separator />

                            {/* Real World Use Case */}
                            {content.real_world_use_case && (
                                <section>
                                    <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                                        <Lightbulb className="h-5 w-5 text-yellow-500" />
                                        Real-World Use Case
                                    </h3>
                                    <p className="text-muted-foreground">{content.real_world_use_case}</p>
                                </section>
                            )}

                            {/* Common Mistakes */}
                            {content.common_mistakes?.length > 0 && (
                                <section>
                                    <h3 className="text-lg font-semibold mb-3 text-red-500">Common Mistakes</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                                        {content.common_mistakes.map((mistake, i) => (
                                            <li key={i}>{mistake}</li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* Practice Exercises */}
                            {content.practice_exercises?.length > 0 && (
                                <section>
                                    <h3 className="text-lg font-semibold mb-3">Practice Exercises (Checklist)</h3>
                                    <div className="space-y-3">
                                        {content.practice_exercises.map((ex, i) => {
                                            const id = `${subSkillId}-ms-${i}`;
                                            const isChecked = completedMicroSkills.has(id);
                                            const text = typeof ex === 'string' ? ex : ex.title;

                                            return (
                                                <div
                                                    key={i}
                                                    onClick={() => handleToggleMicroSkill(text, i)}
                                                    className={`
                                                        flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all
                                                        ${isChecked ? 'bg-emerald-50 border-emerald-200' : 'bg-card border-border hover:bg-accent/50'}
                                                    `}
                                                >
                                                    <div className={`mt-0.5 ${isChecked ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                                                        {isChecked ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                                                    </div>
                                                    <span className={`${isChecked ? 'text-emerald-900' : 'text-foreground'}`}>
                                                        {text}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            )}

                            {/* Interview Questions */}
                            {content.interview_questions?.length > 0 && (
                                <section className="bg-secondary/20 rounded-xl p-6">
                                    <h3 className="text-lg font-semibold mb-3">Interview Questions</h3>
                                    <ul className="space-y-3">
                                        {content.interview_questions.map((q, i) => (
                                            <li key={i} className="flex gap-2 text-sm">
                                                <span className="font-bold text-primary">Q{i + 1}.</span>
                                                <span className="text-foreground">{q}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* Knowledge Check Quiz */}
                            {content.quiz && (
                                <section className="mt-12 bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-12">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Zap className="h-5 w-5 text-primary" />
                                        <h3 className="text-xl font-bold">Unlocking Challenge</h3>
                                    </div>
                                    <p className="text-foreground font-medium mb-6">{content.quiz.question}</p>

                                    <div className="space-y-3 mb-6">
                                        {content.quiz.options.map((option, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => {
                                                    setSelectedQuizOption(idx);
                                                    setQuizStatus(null);
                                                }}
                                                className={`
                                                    w-full text-left p-4 rounded-xl border-2 transition-all
                                                    ${selectedQuizOption === idx
                                                        ? 'border-primary bg-primary/10 shadow-md'
                                                        : 'border-border bg-card hover:border-primary/50'}
                                                    ${quizStatus === 'correct' && idx === content.quiz.correctAnswerIndex ? 'border-emerald-500 bg-emerald-50' : ''}
                                                    ${quizStatus === 'incorrect' && selectedQuizOption === idx ? 'border-red-500 bg-red-50' : ''}
                                                `}
                                                disabled={quizStatus === 'correct'}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">{option}</span>
                                                    {selectedQuizOption === idx && <div className="h-4 w-4 rounded-full border-4 border-primary" />}
                                                </div>
                                            </button>
                                        ))}
                                    </div>

                                    <Button
                                        className="w-full h-12 text-lg font-bold"
                                        disabled={selectedQuizOption === null || quizStatus === 'correct'}
                                        onClick={handleQuizSubmit}
                                    >
                                        {quizStatus === 'correct' ? 'Topic Unlocked!' : 'Submit Answer'}
                                    </Button>

                                    {quizStatus === 'incorrect' && (
                                        <p className="text-center text-red-500 text-sm mt-4 font-bold animate-bounce">
                                            Not quite! Please try the challenge again.
                                        </p>
                                    )}
                                </section>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                            <BookOpen className="h-12 w-12 mb-4 opacity-20" />
                            <p>Select a sub-skill to view its learning guide.</p>
                        </div>
                    )}
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
