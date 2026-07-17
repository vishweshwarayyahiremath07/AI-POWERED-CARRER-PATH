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
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import api from '@/services/api.js';
import { dollarToRupee } from '@/lib/currencySymbol';

interface CareerRecommendation {
  id: string;
  title: string;
  description: string;
  fitScore: number;
  salaryRange: string;
  // keep raw USD and converted INR when available
  salaryRangeUSD?: string;
  salaryRangeINR?: string;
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
  const location = useLocation();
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
    },
    {
      id: '5',
      title: 'Product Manager',
      description: 'Lead cross-functional teams to build products from concept to launch, aligning user needs and business goals.',
      fitScore: 4.1,
      salaryRange: '$85,000 - $160,000',
      growthRate: '+12%',
      demandLevel: 'High',
      requiredSkills: ['Roadmapping', 'User Research', 'Analytics', 'Prioritization', 'Communication'],
      strengthsMatch: ['Leadership potential', 'User empathy', 'Strategic thinking'],
      areasToImprove: ['Technical depth', 'Experimentation design', 'Stakeholder management'],
      icon: '📦',
      color: 'text-accent'
    },
    {
      id: '6',
      title: 'Cybersecurity Analyst',
      description: 'Protect systems and networks by monitoring threats, responding to incidents, and enforcing security best practices.',
      fitScore: 4.3,
      salaryRange: '$80,000 - $140,000',
      growthRate: '+31%',
      demandLevel: 'High',
      requiredSkills: ['Network Security', 'SIEM', 'Threat Analysis', 'Scripting', 'Compliance'],
      strengthsMatch: ['Attention to detail', 'Risk awareness', 'Analytical mindset'],
      areasToImprove: ['Cloud security', 'Incident response playbooks', 'Automation'],
      icon: '🛡️',
      color: 'text-success'
    },
    {
      id: '7',
      title: 'Cloud Engineer',
      description: 'Design and maintain scalable cloud infrastructure, optimizing cost, performance, and reliability.',
      fitScore: 4.0,
      salaryRange: '$90,000 - $170,000',
      growthRate: '+24%',
      demandLevel: 'High',
      requiredSkills: ['AWS/Azure/GCP', 'IaC (Terraform)', 'Containers', 'CI/CD', 'Networking'],
      strengthsMatch: ['Systems thinking', 'Automation focus', 'Problem solving'],
      areasToImprove: ['Cost governance', 'Observability', 'Security hardening'],
      icon: '☁️',
      color: 'text-primary'
    },
    {
      id: '8',
      title: 'Mechanical Engineer',
      description: 'Design, test, and improve mechanical devices and systems across manufacturing and product development.',
      fitScore: 3.8,
      salaryRange: '$65,000 - $120,000',
      growthRate: '+8%',
      demandLevel: 'Medium',
      requiredSkills: ['CAD', 'Materials', 'Thermodynamics', 'FEA', 'Manufacturing'],
      strengthsMatch: ['Hands-on building', 'Analytical skills', 'Precision'],
      areasToImprove: ['Rapid prototyping', 'Supplier management', 'Sustainability'],
      icon: '⚙️',
      color: 'text-warning'
    },
    {
      id: '9',
      title: 'Financial Analyst',
      description: 'Evaluate financial data to support budgeting, forecasting, and investment decisions.',
      fitScore: 3.9,
      salaryRange: '$60,000 - $110,000',
      growthRate: '+7%',
      demandLevel: 'Medium',
      requiredSkills: ['Excel/Sheets', 'Financial Modeling', 'Accounting', 'SQL', 'Visualization'],
      strengthsMatch: ['Quantitative skills', 'Attention to detail', 'Communication'],
      areasToImprove: ['Domain knowledge', 'Scenario analysis', 'Storytelling with data'],
      icon: '💹',
      color: 'text-accent'
    },
    {
      id: '10',
      title: 'Nurse Practitioner',
      description: 'Provide advanced patient care, diagnose conditions, and prescribe treatments in clinical settings.',
      fitScore: 4.4,
      salaryRange: '$95,000 - $150,000',
      growthRate: '+38%',
      demandLevel: 'High',
      requiredSkills: ['Clinical Care', 'Diagnostics', 'Patient Education', 'EMR', 'Collaboration'],
      strengthsMatch: ['Empathy', 'Calm under pressure', 'Teamwork'],
      areasToImprove: ['Specialization', 'Research literacy', 'Practice management'],
      icon: '🩺',
      color: 'text-success'
    }
  ];

  useEffect(() => {
    const loadRecommendations = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams(location.search);
        const assessmentId = params.get('assessmentId');
        if (assessmentId) {
          const res = await api.getAssessmentResults(assessmentId);
          if (res?.success && Array.isArray(res.data?.recommendations)) {
            const mapped: CareerRecommendation[] = res.data.recommendations.map((r: any, i: number) => ({
              id: String(i + 1),
              title: r.title,
              description: r.description,
              fitScore: Math.max(1, Math.min(5, Math.round((r.matchPercentage || 75) / 20))),
              salaryRange: r.salary,
              salaryRangeUSD: r.salary,
              growthRate: r.outlook || '+10%',
              demandLevel: 'High',
              requiredSkills: r.skills || [],
              strengthsMatch: r.skills?.slice(0, 3) || [],
              areasToImprove: ['Experience', 'Certifications', 'Projects'],
              icon: '💼',
              color: 'text-primary'
            }));
            setRecommendations(mapped);
            setIsLoading(false);
            return;
          }
        }
        // fallback to mock
        await new Promise(resolve => setTimeout(resolve, 1000));
        setRecommendations(mockRecommendations);
      } catch (e) {
        setRecommendations(mockRecommendations);
      } finally {
        setIsLoading(false);
      }
    };
    loadRecommendations();
  }, [location.search]);

  const renderStars = (score: number) => {
    const fullStars = Math.floor(score);
    const hasHalfStar = score % 1 !== 0;
    
    return (
      <div className="flex items-center space-x-1">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={i} className="h-4 w-4 text-[#FDCB6E] fill-[#FDCB6E]" />
        ))}
        {hasHalfStar && (
          <Star className="h-4 w-4 text-[#FDCB6E] fill-[#FDCB6E] opacity-50" />
        )}
        {[...Array(5 - Math.ceil(score))].map((_, i) => (
          <Star key={i + fullStars} className="h-4 w-4 text-gray-200" />
        ))}
        <span className="ml-2 text-sm font-semibold text-gray-700">{score.toFixed(1)}</span>
      </div>
    );
  };

  const getDemandColor = (level: string) => {
    switch (level) {
      case 'High': return 'bg-[#00B894]/10 text-[#00B894] border-[#00B894]/20';
      case 'Medium': return 'bg-[#FDCB6E]/15 text-[#d4a017] border-[#FDCB6E]/30';
      case 'Low': return 'bg-red-50 text-red-500 border-red-200';
      default: return 'bg-gray-50 text-gray-500 border-gray-200';
    }
  };

  const handleRetakeAssessment = () => {
    navigate('/assessment');
  };

  const handleExportResults = async () => {
    const container = document.getElementById('results-print-area') as HTMLElement | null;
    if (!container) {
      toast({ title: 'Export Failed', description: 'Could not find results to export.' });
      return;
    }

    try {
      const ensureScript = (src: string) => new Promise<void>((resolve, reject) => {
        const existing = Array.from(document.querySelectorAll(`script[src="${src}"]`))[0] as HTMLScriptElement | undefined;
        if (existing) { existing.onload = () => resolve(); resolve(); return; }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.body.appendChild(script);
      });

      // Load libraries if not already present on window
      if (!(window as any).html2canvas) {
        await ensureScript('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
      }
      if (!((window as any).jspdf && (window as any).jspdf.jsPDF)) {
        await ensureScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
      }

      const html2canvas = (window as any).html2canvas as (element: HTMLElement, opts?: any) => Promise<HTMLCanvasElement>;
      const { jsPDF } = (window as any).jspdf;

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFCFA'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        pdf.addPage();
        position = position - pageHeight;
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      pdf.save('career-results.pdf');
      toast({ title: 'Exported', description: 'Your PDF was downloaded.' });
    } catch (err) {
      toast({ title: 'Export Failed', description: 'Please try again or check console.' });
      // eslint-disable-next-line no-console
      console.error('PDF export error', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen hero-background flex items-center justify-center">
        <Card className="glass-card w-full max-w-md text-center p-0">
          <CardContent className="pt-10 pb-10">
            {/* Animated spinner */}
            <div className="relative mx-auto mb-8 w-20 h-20">
              <div className="absolute inset-0 rounded-full border-4 border-gray-100" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#6C5CE7] animate-spin" />
              <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-[#FF6B6B] animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
            </div>
            <h2 className="text-2xl font-poppins font-bold text-gradient mb-4">
              Analyzing Your Profile
            </h2>
            <p className="text-gray-400 mb-8">
              Our AI is processing your responses to generate personalized career recommendations...
            </p>
            <div className="space-y-3">
              {['Analyzing interests and strengths', 'Matching with career database', 'Calculating compatibility scores'].map((text, i) => (
                <div key={i} className={`flex items-center justify-center space-x-3 text-sm text-gray-500 animate-fade-in-up stagger-${i + 1}`}>
                  <div className={`w-2 h-2 rounded-full animate-breathe ${
                    i === 0 ? 'bg-[#6C5CE7]' : i === 1 ? 'bg-[#FF6B6B]' : 'bg-[#00B894]'
                  }`} />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen hero-background py-8">
      <div id="results-print-area" className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in-up">
          <Badge className="bg-[#00B894]/10 text-[#00B894] border-[#00B894]/20 mb-4">
            ✨ Results Ready
          </Badge>
          <h1 className="text-3xl md:text-4xl font-poppins font-bold text-gradient mb-4">
            Your Career Recommendations
          </h1>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Based on your assessment, we've identified the career paths that best match your 
            interests, strengths, and preferences.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 no-print animate-fade-in-up stagger-2">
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
            <Card key={career.id} className={`glass-card border-gray-100 animate-fade-in-up`} style={{ animationDelay: `${index * 0.1}s` }}>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex items-center space-x-4">
                    <div className="text-4xl animate-bounce-in" style={{ animationDelay: `${index * 0.15}s` }}>{career.icon}</div>
                    <div>
                      <div className="flex items-center space-x-3 mb-2 flex-wrap">
                        <CardTitle className="text-2xl font-poppins text-gray-900">{career.title}</CardTitle>
                        <Badge className="bg-[#6C5CE7]/8 text-[#6C5CE7] border-[#6C5CE7]/15 font-semibold">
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
                <CardDescription className="text-base leading-relaxed mt-4 text-gray-500">
                  {career.description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="bg-gray-50 p-1 rounded-xl">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-white data-[state=active]:text-[#6C5CE7] data-[state=active]:shadow-sm rounded-lg">Overview</TabsTrigger>
                    <TabsTrigger value="skills" className="data-[state=active]:bg-white data-[state=active]:text-[#6C5CE7] data-[state=active]:shadow-sm rounded-lg">Skills</TabsTrigger>
                    <TabsTrigger value="growth" className="data-[state=active]:bg-white data-[state=active]:text-[#6C5CE7] data-[state=active]:shadow-sm rounded-lg">Growth</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6 mt-6">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="bg-gray-50/80 rounded-xl p-5 text-center border border-gray-100">
                        <DollarSign className="h-8 w-8 text-[#00B894] mx-auto mb-2" />
                        <h4 className="font-semibold mb-1 text-gray-900">Salary Range</h4>
                        <p className="text-gray-500 text-sm">{dollarToRupee(career.salaryRangeUSD || career.salaryRange)}</p>
                      </div>
                      <div className="bg-gray-50/80 rounded-xl p-5 text-center border border-gray-100">
                        <TrendingUp className="h-8 w-8 text-[#6C5CE7] mx-auto mb-2" />
                        <h4 className="font-semibold mb-1 text-gray-900">Growth Rate</h4>
                        <p className="text-gray-500 text-sm">{career.growthRate} (10 years)</p>
                      </div>
                      <div className="bg-gray-50/80 rounded-xl p-5 text-center border border-gray-100">
                        <Users className="h-8 w-8 text-[#FF6B6B] mx-auto mb-2" />
                        <h4 className="font-semibold mb-1 text-gray-900">Job Demand</h4>
                        <p className="text-gray-500 text-sm">{career.demandLevel}</p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="skills" className="space-y-6 mt-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center text-gray-900">
                          <BookOpen className="h-4 w-4 mr-2 text-[#6C5CE7]" />
                          Required Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {career.requiredSkills.map((skill, i) => (
                            <Badge key={i} variant="outline" className="bg-white border-gray-200 text-gray-700">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center text-gray-900">
                          <Award className="h-4 w-4 mr-2 text-[#00B894]" />
                          Your Strengths
                        </h4>
                        <ul className="space-y-2">
                          {career.strengthsMatch.map((strength, i) => (
                            <li key={i} className="flex items-center text-sm text-gray-600">
                              <div className="w-2 h-2 bg-[#00B894] rounded-full mr-3"></div>
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="growth" className="space-y-6 mt-6">
                    <div>
                      <h4 className="font-semibold mb-4 flex items-center text-gray-900">
                        <TrendingUp className="h-4 w-4 mr-2 text-[#FDCB6E]" />
                        Areas for Development
                      </h4>
                      <div className="space-y-3">
                        {career.areasToImprove.map((area, i) => (
                          <div key={i} className="flex items-center justify-between bg-gray-50 border border-gray-100 p-4 rounded-xl">
                            <span className="text-sm text-gray-700 font-medium">{area}</span>
                            <div className="flex items-center space-x-3">
                              <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full rounded-full bg-gradient-to-r from-[#6C5CE7] to-[#a855f7]" 
                                  style={{ width: `${30 + (i * 20)}%` }}
                                />
                              </div>
                              <Button size="sm" variant="outline" className="text-xs border-gray-200 hover:border-[#6C5CE7] hover:text-[#6C5CE7]">
                                Learn
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-6 pt-6 border-t border-gray-100">
                  <Button
                    className="btn-primary w-full md:w-auto group"
                    onClick={() => {
                      // Build a slug from the career title to match `CareersPage` / `CareerDetailPage` ids
                      const slug = String(career.title)
                        .toLowerCase()
                        .replace(/[^a-z0-9\s-]/g, '')
                        .trim()
                        .replace(/\s+/g, '-');
                      navigate(`/careers/${slug}`);
                    }}
                  >
                    <span>Explore {career.title} Path</span>
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Next Steps */}
        <Card className="glass-card mt-12 animate-fade-in-up">
          <CardHeader>
            <CardTitle className="text-2xl font-poppins text-center text-gray-900">
              Ready to Take Action?
            </CardTitle>
            <CardDescription className="text-center text-lg text-gray-500">
              These recommendations are just the beginning. Here's how to move forward:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: BookOpen, title: 'Research & Learn', desc: 'Dive deeper into your top career matches and start building relevant skills', color: 'from-[#6C5CE7] to-[#a855f7]' },
                { icon: Users, title: 'Connect & Network', desc: 'Reach out to professionals in your fields of interest for advice and mentorship', color: 'from-[#FF6B6B] to-[#FFA07A]' },
                { icon: Target, title: 'Take Action', desc: 'Start applying for internships, projects, or courses in your chosen field', color: 'from-[#00B894] to-[#55efc4]' }
              ].map((step, i) => (
                <div key={i} className={`text-center space-y-3 animate-fade-in-up stagger-${i + 1}`}>
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${step.color} w-fit mx-auto shadow-lg`}>
                    <step.icon className="h-7 w-7 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900">{step.title}</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResultsPage;