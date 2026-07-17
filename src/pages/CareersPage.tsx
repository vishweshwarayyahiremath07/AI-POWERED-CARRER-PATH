import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Briefcase, GraduationCap, Layers, ArrowRight } from 'lucide-react';

type Career = {
  id: string;
  title: string;
  summary: string;
  category: string;
  skills: string[];
};

const DEFAULT_CAREERS: Career[] = [
  { id: 'software-engineer', title: 'Software Engineer', summary: 'Design, build, and maintain scalable software systems and applications.', category: 'Technology', skills: ['Programming', 'Data Structures', 'Problem Solving'] },
  { id: 'data-scientist', title: 'Data Scientist', summary: 'Analyze complex data to generate insights and build predictive models.', category: 'Technology', skills: ['Python', 'Statistics', 'Machine Learning'] },
  { id: 'ui-ux-designer', title: 'UI/UX Designer', summary: 'Create intuitive user experiences and compelling user interfaces.', category: 'Design', skills: ['Wireframing', 'Prototyping', 'User Research'] },
  { id: 'marketing-manager', title: 'Marketing Manager', summary: 'Plan and execute campaigns to grow brand awareness and demand.', category: 'Business', skills: ['SEO', 'Analytics', 'Content Strategy'] },
  { id: 'civil-engineer', title: 'Civil Engineer', summary: 'Design and oversee construction projects like roads, bridges, and buildings.', category: 'Engineering', skills: ['Structural Analysis', 'AutoCAD', 'Project Management'] },
  { id: 'nurse', title: 'Registered Nurse', summary: 'Provide patient care and support physicians in medical settings.', category: 'Healthcare', skills: ['Clinical Care', 'Communication', 'Critical Thinking'] },
  { id: 'product-manager', title: 'Product Manager', summary: 'Lead cross-functional teams to build and launch successful products.', category: 'Business', skills: ['Roadmapping', 'User Research', 'Analytics'] },
  { id: 'cybersecurity-analyst', title: 'Cybersecurity Analyst', summary: 'Monitor and protect systems from security threats and vulnerabilities.', category: 'Technology', skills: ['Network Security', 'Threat Analysis', 'Scripting'] },
  { id: 'cloud-engineer', title: 'Cloud Engineer', summary: 'Design and maintain scalable cloud infrastructure and automation.', category: 'Technology', skills: ['AWS', 'Terraform', 'Containers'] },
  { id: 'financial-analyst', title: 'Financial Analyst', summary: 'Analyze financial data to support budgeting and investment decisions.', category: 'Finance', skills: ['Modeling', 'Excel/Sheets', 'Accounting'] },
  { id: 'devops-engineer', title: 'DevOps Engineer', summary: 'Build CI/CD pipelines and automate infrastructure for reliable releases.', category: 'Technology', skills: ['CI/CD', 'Kubernetes', 'Scripting'] },
  { id: 'data-engineer', title: 'Data Engineer', summary: 'Design and maintain data pipelines and warehousing solutions.', category: 'Technology', skills: ['ETL', 'SQL', 'Big Data'] },
  { id: 'ml-engineer', title: 'Machine Learning Engineer', summary: 'Deploy and scale machine learning models into production systems.', category: 'Technology', skills: ['Python', 'ML Ops', 'Model Deployment'] },
  { id: 'qa-engineer', title: 'QA Engineer', summary: 'Ensure product quality with automated and manual testing strategies.', category: 'Technology', skills: ['Test Automation', 'Selenium', 'API Testing'] },
  { id: 'hr-manager', title: 'HR Manager', summary: 'Oversee recruitment, employee relations, and organizational development.', category: 'Business', skills: ['Recruiting', 'Compliance', 'People Management'] },
  { id: 'sales-manager', title: 'Sales Manager', summary: 'Lead sales teams to achieve revenue targets and expand market share.', category: 'Business', skills: ['Leadership', 'CRM', 'Negotiation'] },
  { id: 'graphic-designer', title: 'Graphic Designer', summary: 'Create visuals for branding, marketing, and digital content.', category: 'Design', skills: ['Illustration', 'Typography', 'Adobe Suite'] },
  { id: 'business-analyst', title: 'Business Analyst', summary: 'Translate business needs into actionable technical requirements.', category: 'Business', skills: ['Requirements', 'Process Mapping', 'SQL'] },
  { id: 'electrical-engineer', title: 'Electrical Engineer', summary: 'Design and test electrical systems and components.', category: 'Engineering', skills: ['Circuit Design', 'MATLAB', 'Embedded Systems'] },
  { id: 'pharmacist', title: 'Pharmacist', summary: 'Dispense medications and advise on safe, effective usage.', category: 'Healthcare', skills: ['Pharmacology', 'Patient Counseling', 'Regulatory Compliance'] }
];

const categoryBorderColors: Record<string, string> = {
  Technology: 'border-l-[#6C5CE7]',
  Design: 'border-l-[#FF6B6B]',
  Business: 'border-l-[#FDCB6E]',
  Engineering: 'border-l-[#00B894]',
  Healthcare: 'border-l-[#e17055]',
  Finance: 'border-l-[#a855f7]',
  Education: 'border-l-[#74b9ff]',
};

const CareersPage = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const [category, setCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(DEFAULT_CAREERS.map((c) => c.category)));
    return ['All', ...unique];
  }, []);

  const filteredCareers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEFAULT_CAREERS.filter((c) => {
      const matchesQuery = !q
        || c.title.toLowerCase().includes(q)
        || c.summary.toLowerCase().includes(q)
        || c.skills.some((s) => s.toLowerCase().includes(q));
      const matchesCategory = category === 'All' || c.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [query, category]);

  return (
    <div className="hero-background py-12 md:py-16 min-h-screen">
      <div className="container mx-auto px-4">
        <div className="mb-10 md:mb-14 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-[#6C5CE7]/10">
              <Briefcase className="h-5 w-5 text-[#6C5CE7]" />
            </div>
            <span className="text-sm uppercase tracking-wider text-gray-400 font-semibold">Explore Careers</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-poppins font-bold text-gray-900">Find Your Next Career Path</h1>
          <p className="text-gray-500 mt-3 max-w-2xl">
            Browse curated roles across industries. Filter by category or search by skills and titles.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white/80 backdrop-blur-sm border border-gray-100 rounded-xl p-4 md:p-6 mb-8 shadow-sm animate-fade-in-up stagger-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="md:col-span-2 flex items-center gap-3">
              <Search className="h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by title, skill, or keyword"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="input-glass"
              />
            </div>
            <div className="flex items-center gap-3">
              <Layers className="h-4 w-4 text-gray-400" />
              <select
                className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#6C5CE7] focus:ring-2 focus:ring-[#6C5CE7]/10 transition-all"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCareers.map((career, idx) => (
            <Card 
              key={career.id} 
              className={`glass-card border-l-4 ${categoryBorderColors[career.category] || 'border-l-gray-300'} h-full flex flex-col card-hover-lift animate-fade-in-up`}
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-1">
                  <CardTitle className="text-lg text-gray-900">{career.title}</CardTitle>
                  <Badge variant="secondary" className="bg-gray-50 text-gray-500 border-gray-200 text-xs">{career.category}</Badge>
                </div>
                <CardDescription className="text-gray-500 text-sm">{career.summary}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col pt-0">
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {career.skills.map((skill) => (
                    <Badge key={skill} className="bg-[#6C5CE7]/8 text-[#6C5CE7] border-[#6C5CE7]/15 text-xs">{skill}</Badge>
                  ))}
                </div>
                <div className="mt-auto pt-4 border-t border-gray-100">
                  <Button className="btn-primary w-full group" onClick={() => navigate(`/careers/${career.id}`)}>
                    <span>Explore {career.title}</span>
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCareers.length === 0 && (
          <div className="text-center text-gray-400 py-20 animate-fade-in-up">
            <GraduationCap className="h-10 w-10 mx-auto mb-4 text-gray-300" />
            <p className="text-lg">No careers match your search. Try a different keyword.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CareersPage;
