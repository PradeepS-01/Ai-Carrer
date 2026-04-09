
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { authApi } from '@/services/api';
import { toast } from 'sonner';
import {
    User, MapPin, Briefcase, GraduationCap, Github, Linkedin, Globe,
    Edit2, Plus, Trash2, Save, X, ExternalLink
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';

export default function Profile() {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        headline: '',
        bio: '',
        location: '',
        socialLinks: { linkedin: '', github: '', website: '' },
        experience: [],
        education: []
    });

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        fetchProfile();
    }, [user]);

    const fetchProfile = async () => {
        if (user?.id) {
            try {
                const res = await authApi.getProfile(user.id);
                const userData = res.user;
                setProfile(userData);
                setFormData({
                    name: userData.name || '',
                    headline: userData.headline || '',
                    bio: userData.bio || '',
                    location: userData.location || '',
                    socialLinks: userData.socialLinks || { linkedin: '', github: '', website: '' },
                    experience: userData.experience || [],
                    education: userData.education || []
                });
            } catch (error) {
                console.error("Failed to fetch profile:", error);
                toast.error("Failed to load profile");
            } finally {
                setLoading(false);
            }
        }
    };

    const handleSave = async () => {
        try {
            const res = await authApi.updateProfile(user.id, formData);
            setProfile(res.user);
            setIsEditing(false);
            toast.success("Profile updated successfully!");
        } catch (error) {
            toast.error("Failed to update profile");
        }
    };

    const addExperience = () => {
        setFormData({
            ...formData,
            experience: [...formData.experience, { company: '', role: '', duration: '', description: '' }]
        });
    };

    const removeExperience = (index) => {
        const newExp = [...formData.experience];
        newExp.splice(index, 1);
        setFormData({ ...formData, experience: newExp });
    };

    const updateExperience = (index, field, value) => {
        const newExp = [...formData.experience];
        newExp[index] = { ...newExp[index], [field]: value };
        setFormData({ ...formData, experience: newExp });
    };

    const addEducation = () => {
        setFormData({
            ...formData,
            education: [...formData.education, { institution: '', degree: '', year: '' }]
        });
    };

    const removeEducation = (index) => {
        const newEdu = [...formData.education];
        newEdu.splice(index, 1);
        setFormData({ ...formData, education: newEdu });
    };

    const updateEducation = (index, field, value) => {
        const newEdu = [...formData.education];
        newEdu[index] = { ...newEdu[index], [field]: value };
        setFormData({ ...formData, education: newEdu });
    };

    if (authLoading || loading) {
        return (
            <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (!profile) return null;

    return (
        <div className="container max-w-4xl py-8 space-y-8">
            {/* Header / Profile Card */}
            <Card>
                <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-lg relative"></div>
                <CardContent className="pt-0 relative px-6 md:px-10 pb-8">
                    <div className="flex flex-col md:flex-row items-start md:items-end -mt-12 mb-6 gap-6">
                        <div className="h-32 w-32 rounded-full border-4 border-background bg-muted flex items-center justify-center text-4xl font-bold text-muted-foreground shadow-lg shrink-0">
                            {profile.name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="flex-1 space-y-1 mt-2 md:mt-0">
                            <h1 className="text-3xl font-bold capitalize">{profile.name}</h1>
                            {profile.headline ? (
                                <p className="text-lg text-muted-foreground">{profile.headline}</p>
                            ) : (
                                <p className="text-lg text-muted-foreground italic">Add a headline...</p>
                            )}

                            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                                {profile.location && (
                                    <div className="flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" />
                                        {profile.location}
                                    </div>
                                )}
                                {profile.email && (
                                    <div className="flex items-center gap-1">
                                        <span className="opacity-70">@</span>
                                        {profile.email}
                                    </div>
                                )}
                            </div>
                        </div>

                        <Button onClick={() => setIsEditing(true)} variant="outline" className="gap-2">
                            <Edit2 className="h-4 w-4" />
                            Edit Profile
                        </Button>
                    </div>

                    {profile.bio && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-lg">About</h3>
                            <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                                {profile.bio}
                            </p>
                        </div>
                    )}

                    {/* Social Links */}
                    {(profile.socialLinks?.linkedin || profile.socialLinks?.github || profile.socialLinks?.website) && (
                        <div className="flex gap-4 mt-6">
                            {profile.socialLinks.linkedin && (
                                <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-[#0077b5] transition-colors">
                                    <Linkedin className="h-5 w-5" />
                                </a>
                            )}
                            {profile.socialLinks.github && (
                                <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                                    <Github className="h-5 w-5" />
                                </a>
                            )}
                            {profile.socialLinks.website && (
                                <a href={profile.socialLinks.website} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                                    <Globe className="h-5 w-5" />
                                </a>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-8">
                    {/* Experience Section */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Briefcase className="h-5 w-5 text-primary" />
                                Experience
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {profile.experience?.length > 0 ? (
                                profile.experience.map((exp, i) => (
                                    <div key={i} className="space-y-1 relative pl-4 border-l-2 border-muted">
                                        <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-muted border border-background ring-4 ring-background" />
                                        <h4 className="font-semibold text-base">{exp.role}</h4>
                                        <div className="text-sm font-medium text-foreground/80">{exp.company}</div>
                                        <p className="text-xs text-muted-foreground mb-2">{exp.duration}</p>
                                        {exp.description && (
                                            <p className="text-sm text-muted-foreground">{exp.description}</p>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground italic">No experience added yet.</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Education Section */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="h-5 w-5 text-primary" />
                                Education
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {profile.education?.length > 0 ? (
                                profile.education.map((edu, i) => (
                                    <div key={i} className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 p-3 rounded-lg hover:bg-accent/30 transition-colors">
                                        <div>
                                            <h4 className="font-semibold">{edu.institution}</h4>
                                            <p className="text-sm text-muted-foreground">{edu.degree}</p>
                                        </div>
                                        <span className="text-xs font-medium bg-secondary px-2 py-1 rounded">
                                            {edu.year}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground italic">No education details added yet.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-8">
                    {/* Enrolled Skills Sidebar */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Enrolled Skills</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2">
                                {profile.skillProgress?.length > 0 &&
                                    Array.from(new Set(profile.skillProgress.map(s => s.skill.toLowerCase())))
                                        .map(uniqueSkillName => {
                                            const s = profile.skillProgress.find(sp => sp.skill.toLowerCase() === uniqueSkillName);
                                            return s;
                                        })
                                        .filter(s => s && s.skill !== 'General')
                                        .map((s) => (
                                            <Badge key={s.skill} variant="secondary" className="px-3 py-1 capitalize">
                                                {s.skill}
                                            </Badge>
                                        ))}
                                {(!profile.skillProgress || profile.skillProgress.filter(s => s.skill !== 'General').length === 0) && (
                                    <p className="text-sm text-muted-foreground italic">No active skills yet.</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Edit Profile Dialog */}
            <Dialog open={isEditing} onOpenChange={setIsEditing}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Basic Info */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Basic Info</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Full Name</Label>
                                    <Input
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Location</Label>
                                    <Input
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="City, Country"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Headline</Label>
                                <Input
                                    value={formData.headline}
                                    onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                                    placeholder="e.g. Full Stack Developer"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Bio</Label>
                                <Textarea
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    placeholder="Tell us about yourself..."
                                    className="h-24"
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* Social Links */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Social Links</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label>LinkedIn URL</Label>
                                    <Input
                                        value={formData.socialLinks.linkedin}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            socialLinks: { ...formData.socialLinks, linkedin: e.target.value }
                                        })}
                                        placeholder="https://linkedin.com/in/..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>GitHub URL</Label>
                                    <Input
                                        value={formData.socialLinks.github}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            socialLinks: { ...formData.socialLinks, github: e.target.value }
                                        })}
                                        placeholder="https://github.com/..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Website URL</Label>
                                    <Input
                                        value={formData.socialLinks.website}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            socialLinks: { ...formData.socialLinks, website: e.target.value }
                                        })}
                                        placeholder="https://..."
                                    />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Experience */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Experience</h3>
                                <Button variant="outline" size="sm" onClick={addExperience} className="h-8 gap-1">
                                    <Plus className="h-3.5 w-3.5" /> Add
                                </Button>
                            </div>

                            {formData.experience.map((exp, i) => (
                                <div key={i} className="p-4 rounded-lg border bg-card relative space-y-3">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-2 top-2 h-8 w-8 text-muted-foreground hover:text-destructive"
                                        onClick={() => removeExperience(i)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs">Role</Label>
                                            <Input
                                                value={exp.role}
                                                onChange={(e) => updateExperience(i, 'role', e.target.value)}
                                                placeholder="e.g. Senior Developer"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs">Company</Label>
                                            <Input
                                                value={exp.company}
                                                onChange={(e) => updateExperience(i, 'company', e.target.value)}
                                                placeholder="e.g. Tech Corp"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs">Duration</Label>
                                        <Input
                                            value={exp.duration}
                                            onChange={(e) => updateExperience(i, 'duration', e.target.value)}
                                            placeholder="e.g. 2020 - Present"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs">Description</Label>
                                        <Textarea
                                            value={exp.description}
                                            onChange={(e) => updateExperience(i, 'description', e.target.value)}
                                            placeholder="Describe your responsibilities..."
                                            className="h-20"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Separator />

                        {/* Education */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Education</h3>
                                <Button variant="outline" size="sm" onClick={addEducation} className="h-8 gap-1">
                                    <Plus className="h-3.5 w-3.5" /> Add
                                </Button>
                            </div>

                            {formData.education.map((edu, i) => (
                                <div key={i} className="p-4 rounded-lg border bg-card relative space-y-3">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-2 top-2 h-8 w-8 text-muted-foreground hover:text-destructive"
                                        onClick={() => removeEducation(i)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs">Institution</Label>
                                            <Input
                                                value={edu.institution}
                                                onChange={(e) => updateEducation(i, 'institution', e.target.value)}
                                                placeholder="e.g. Harvard University"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs">Degree</Label>
                                            <Input
                                                value={edu.degree}
                                                onChange={(e) => updateEducation(i, 'degree', e.target.value)}
                                                placeholder="e.g. BS Computer Science"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs">Year</Label>
                                            <Input
                                                value={edu.year}
                                                onChange={(e) => updateEducation(i, 'year', e.target.value)}
                                                placeholder="e.g. 2018 - 2022"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                        <Button onClick={handleSave} className="gap-2">
                            <Save className="h-4 w-4" /> Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
