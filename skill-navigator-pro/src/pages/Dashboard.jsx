
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Award, BookOpen, Code, Trophy, ArrowRight } from 'lucide-react';
import { authApi } from '@/services/api';

export default function Dashboard() {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        const fetchProfile = async () => {
            if (user?.id) {
                try {
                    const res = await authApi.getProfile(user.id);
                    setProfile(res.user);
                } catch (error) {
                    console.error("Failed to fetch profile:", error);
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchProfile();
    }, [user]);

    if (authLoading || loading) {
        return (
            <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (!profile) return null;

    // Calculate stats
    // Filter duplicates just in case backend has mixed casing duplicates from before
    const uniqueSkills = profile.skillProgress?.reduce((acc, current) => {
        const x = acc.find(item => item.skill.toLowerCase() === current.skill.toLowerCase());
        if (!x) {
            return acc.concat([current]);
        } else {
            return acc;
        }
    }, []) || [];

    const totalSkills = uniqueSkills.length;

    // Aggregate all subskills/projects
    const allSubSkills = profile.skillProgress?.flatMap(s => s.subSkillsProgress) || [];
    const completedProjects = allSubSkills.filter(s => s.projectSubmitted && s.projectPassed).length;
    const totalPoints = allSubSkills.reduce((acc, curr) => acc + (curr.projectScore || 0), 0);
    const avgScore = completedProjects > 0 ? Math.round(totalPoints / completedProjects) : 0;

    // Recent activity (projects)
    const recentProjects = allSubSkills
        .filter(s => s.projectSubmitted)
        .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
        .slice(0, 5);

    return (
        <div className="container py-8 space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Welcome back, {profile.name}!</h1>
                    <p className="text-muted-foreground mt-1">Here's an overview of your learning journey.</p>
                </div>
                <Button onClick={() => navigate('/')}>
                    Find New Skill
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                    title="Enrolled Skills"
                    value={totalSkills}
                    icon={BookOpen}
                    description="Active learning paths"
                />
                <StatsCard
                    title="Projects Completed"
                    value={completedProjects}
                    icon={Code}
                    description="Successful submissions"
                />
                <StatsCard
                    title="Average Score"
                    value={`${avgScore}%`}
                    icon={Trophy}
                    description="Across all projects"
                />
                <StatsCard
                    title="Total Points"
                    value={totalPoints}
                    icon={Award}
                    description="Lifetime earned score"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content - Active Skills */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Skills</CardTitle>
                            <CardDescription>Progress tracking for ongoing roadmaps</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {uniqueSkills.length > 0 ? (
                                uniqueSkills.map((skill) => (
                                    <div key={skill.skill} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="font-medium capitalize">{skill.skill}</div>
                                            <span className="text-sm text-muted-foreground">
                                                {skill.completionPercentage || 0}%
                                            </span>
                                        </div>
                                        <Progress value={skill.completionPercentage || 0} className="h-2" />
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    You haven't enrolled in any skills yet.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent projects */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Projects</CardTitle>
                            <CardDescription>Your latest submissions and scores</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentProjects.length > 0 ? (
                                    recentProjects.map((project, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="space-y-1">
                                                <div className="font-medium">{project.subSkillName || project.subSkillId}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    Passed: {project.projectPassed ? 'Yes' : 'No'}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-lg font-bold ${project.projectScore >= 70 ? 'text-green-600' : 'text-yellow-600'}`}>
                                                    {project.projectScore}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No projects submitted yet.
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar - Quick Actions or Gamification */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Skill Distribution</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={uniqueSkills}>
                                    <XAxis dataKey="skill" hide />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="completionPercentage" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function StatsCard({ title, value, icon: Icon, description }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    {title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground">
                    {description}
                </p>
            </CardContent>
        </Card>
    );
}
