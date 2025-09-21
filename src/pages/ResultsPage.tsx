import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Star, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Clock, 
  BookOpen, 
  Award,
  ArrowRight,
  Download,
  RefreshCw,
  Target
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface CareerRecommendation {
  id: string;
  title: string;
  description: string;
  fitScore: number;
  salaryRange: string;
  growthRate: string;
  demandLevel: 'High' | 'Medium' | 'Low';
  requiredSkills: string[];
  strengthsMatch: string[];
  areasToImprove: string[];
  icon: string;
  color: string;
}

const ResultsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);

  // Mock career recommendations
  const mockRecommendations: CareerRecommendation[] = [
    {
      id: '1',
      title: 'Software Engineer',
      description: 'Design, develop, and maintain software applications and systems using various programming languages and technologies.',
      fitScore: 4.8,
      salaryRange: '$70,000 - $150,000',
      growthRate: '+22%',
      demandLevel: 'High',
      requiredSkills: ['JavaScript', 'Python', 'React', 'Node.js', 'Database Design'],
      strengthsMatch: ['Problem-solving abilities', 'Analytical thinking', 'Technology comfort'],
      areasToImprove: ['Team collaboration', 'Project management', 'Communication skills'],
      icon: '💻',
      color: 'text-accent'
    },
    {
      id: '2',
      title: 'UX/UI Designer',
      description: 'Create intuitive and visually appealing user interfaces for digital products, focusing on user experience and design principles.',
      fitScore: 4.5,
      salaryRange: '$60,000 - $120,000',
      growthRate: '+13%',
      demandLevel: 'High',
      requiredSkills: ['Figma', 'Adobe Creative Suite', 'User Research', 'Prototyping', 'Design Systems'],
      strengthsMatch: ['Creative thinking', 'Visual design skills', 'User empathy'],
      areasToImprove: ['Technical understanding', 'Business acumen', 'Data analysis'],
      icon: '🎨',
      color: 'text-primary'
    },
    {
      id: '3',
      title: 'Data Scientist',
      description: 'Analyze complex data sets to extract insights, build predictive models, and support data-driven decision making.',
      fitScore: 4.2,
      salaryRange: '$80,000 - $160,000',
      growthRate: '+31%',
      demandLevel: 'High',
      requiredSkills: ['Python', 'R', 'SQL', 'Machine Learning', 'Statistics', 'Tableau'],
      strengthsMatch: ['Mathematical abilities', 'Pattern recognition', 'Analytical mindset'],
      areasToImprove: ['Domain expertise', 'Storytelling', 'Business strategy'],
      icon: '📊',
      color: 'text-success'
    },
    {
      id: '4',
      title: 'Digital Marketing Manager',
      description: 'Develop and execute digital marketing strategies across various online channels to drive brand awareness and growth.',
      fitScore: 3.9,
      salaryRange: '$50,000 - $100,000',
      growthRate: '+10%',
      demandLevel: 'Medium',
      requiredSkills: ['SEO/SEM', 'Social Media', 'Analytics', 'Content Strategy', 'Email Marketing'],
      strengthsMatch: ['Communication skills', 'Creative thinking', 'People-oriented approach'],
      areasToImprove: ['Technical skills', 'Data analysis', 'Performance measurement'],
      icon: '📱',
      color: 'text-warning'
    }
  ];

  useEffect(() => {
    // Simulate loading recommendations
    const loadRecommendations = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      setRecommendations(mockRecommendations);
      setIsLoading(false);
    };

    loadRecommendations();
  }, []);

  const renderStars = (score: number) => {
    const fullStars = Math.floor(score);
    const hasHalfStar = score % 1 !== 0;
    
    return (
      <div className="flex items-center space-x-1">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={i} className="h-4 w-4 text-primary fill-current" />
        ))}
        {hasHalfStar && (
          <Star className="h-4 w-4 text-primary fill-current opacity-50" />
        )}
        {[...Array(5 - Math.ceil(score))].map((_, i) => (
          <Star key={i + fullStars} className="h-4 w-4 text-muted-foreground" />
        ))}
        <span className="ml-2 text-sm font-medium">{score.toFixed(1)}</span>
      </div>
    );
  };

  const getDemandColor = (level: string) => {
    switch (level) {
      case 'High': return 'bg-success/10 text-success border-success/20';
      case 'Medium': return 'bg-warning/10 text-warning border-warning/20';
      case 'Low': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-muted/10 text-muted-foreground border-muted/20';
    }
  };

  const handleRetakeAssessment = () => {
    navigate('/assessment');
  };

  const handleExportResults = () => {
    toast({
      title: "Results Exported",
      description: "Your career recommendations have been saved as a PDF",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen hero-background flex items-center justify-center">
        <Card className="glass-card w-full max-w-md text-center">
          <CardContent className="pt-8 pb-8">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mx-auto mb-6"></div>
            <h2 className="text-2xl font-poppins font-bold text-gradient-primary mb-4">
              Analyzing Your Profile
            </h2>
            <p className="text-muted-foreground mb-6">
              Our AI is processing your responses to generate personalized career recommendations...
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-primary rounded-full animate-glow"></div>
                <span>Analyzing interests and strengths</span>
              </div>
              <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-accent rounded-full animate-glow"></div>
                <span>Matching with career database</span>
              </div>
              <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-success rounded-full animate-glow"></div>
                <span>Calculating compatibility scores</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen hero-background py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Badge className="bg-success/10 text-success border-success/20 mb-4">
            ✨ Results Ready
          </Badge>
          <h1 className="text-3xl md:text-4xl font-poppins font-bold text-gradient-primary mb-4">
            Your Career Recommendations
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Based on your assessment, we've identified the career paths that best match your 
            interests, strengths, and preferences.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button onClick={handleExportResults} className="btn-glass">
            <Download className="mr-2 h-4 w-4" />
            Export Results
          </Button>
          <Button onClick={handleRetakeAssessment} variant="outline" className="btn-glass">
            <RefreshCw className="mr-2 h-4 w-4" />
            Retake Assessment
          </Button>
        </div>

        {/* Career Recommendations */}
        <div className="space-y-8">
          {recommendations.map((career, index) => (
            <Card key={career.id} className="assessment-card">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-4xl">{career.icon}</div>
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <CardTitle className="text-2xl font-poppins">{career.title}</CardTitle>
                        <Badge className="bg-primary/10 text-primary border-primary/20">
                          #{index + 1} Match
                        </Badge>
                      </div>
                      {renderStars(career.fitScore)}
                    </div>
                  </div>
                  <Badge className={getDemandColor(career.demandLevel)}>
                    {career.demandLevel} Demand
                  </Badge>
                </div>
                <CardDescription className="text-base leading-relaxed mt-4">
                  {career.description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="glass-panel">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="skills">Skills</TabsTrigger>
                    <TabsTrigger value="growth">Growth</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6 mt-6">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="glass-panel p-4 text-center">
                        <DollarSign className="h-8 w-8 text-success mx-auto mb-2" />
                        <h4 className="font-semibold mb-1">Salary Range</h4>
                        <p className="text-muted-foreground">{career.salaryRange}</p>
                      </div>
                      <div className="glass-panel p-4 text-center">
                        <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
                        <h4 className="font-semibold mb-1">Growth Rate</h4>
                        <p className="text-muted-foreground">{career.growthRate} (10 years)</p>
                      </div>
                      <div className="glass-panel p-4 text-center">
                        <Users className="h-8 w-8 text-accent mx-auto mb-2" />
                        <h4 className="font-semibold mb-1">Job Demand</h4>
                        <p className="text-muted-foreground">{career.demandLevel}</p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="skills" className="space-y-6 mt-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center">
                          <BookOpen className="h-4 w-4 mr-2 text-primary" />
                          Required Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {career.requiredSkills.map((skill, i) => (
                            <Badge key={i} variant="outline" className="glass-panel">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center">
                          <Award className="h-4 w-4 mr-2 text-success" />
                          Your Strengths
                        </h4>
                        <ul className="space-y-2">
                          {career.strengthsMatch.map((strength, i) => (
                            <li key={i} className="flex items-center text-sm">
                              <div className="w-2 h-2 bg-success rounded-full mr-3"></div>
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="growth" className="space-y-6 mt-6">
                    <div>
                      <h4 className="font-semibold mb-4 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-2 text-warning" />
                        Areas for Development
                      </h4>
                      <div className="space-y-3">
                        {career.areasToImprove.map((area, i) => (
                          <div key={i} className="flex items-center justify-between glass-panel p-3">
                            <span className="text-sm">{area}</span>
                            <div className="flex items-center space-x-2">
                              <Progress value={30 + (i * 20)} className="w-20" />
                              <Button size="sm" variant="outline" className="btn-glass">
                                Learn
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-6 pt-6 border-t border-glass-border">
                  <Button className="btn-primary w-full md:w-auto">
                    <span>Explore {career.title} Path</span>
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Next Steps */}
        <Card className="assessment-card mt-12">
          <CardHeader>
            <CardTitle className="text-2xl font-poppins text-center">
              Ready to Take Action?
            </CardTitle>
            <CardDescription className="text-center text-lg">
              These recommendations are just the beginning. Here's how to move forward:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center space-y-3">
                <div className="p-3 rounded-full bg-primary/10 w-fit mx-auto">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <h4 className="font-semibold">Research & Learn</h4>
                <p className="text-sm text-muted-foreground">
                  Dive deeper into your top career matches and start building relevant skills
                </p>
              </div>
              <div className="text-center space-y-3">
                <div className="p-3 rounded-full bg-accent/10 w-fit mx-auto">
                  <Users className="h-8 w-8 text-accent" />
                </div>
                <h4 className="font-semibold">Connect & Network</h4>
                <p className="text-sm text-muted-foreground">
                  Reach out to professionals in your fields of interest for advice and mentorship
                </p>
              </div>
              <div className="text-center space-y-3">
                <div className="p-3 rounded-full bg-success/10 w-fit mx-auto">
                  <Target className="h-8 w-8 text-success" />
                </div>
                <h4 className="font-semibold">Take Action</h4>
                <p className="text-sm text-muted-foreground">
                  Start applying for internships, projects, or courses in your chosen field
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResultsPage;