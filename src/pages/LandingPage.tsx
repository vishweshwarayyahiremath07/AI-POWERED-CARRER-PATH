import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Compass, Star, Users, Zap, Target, Brain, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import heroImage from '@/assets/hero-career.jpg';
import assessmentImage from '@/assets/assessment-hero.jpg';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Recommendations',
      description: 'Advanced algorithms analyze your strengths, interests, and goals to suggest perfect career matches.',
      color: 'text-accent'
    },
    {
      icon: Target,
      title: 'Personalized Assessment',
      description: 'Take our comprehensive assessment covering your interests, subjects, and natural abilities.',
      color: 'text-primary'
    },
    {
      icon: TrendingUp,
      title: 'Career Growth Insights',
      description: 'Get detailed insights on career paths, required skills, and growth opportunities.',
      color: 'text-success'
    },
    {
      icon: Users,
      title: 'Expert Guidance',
      description: 'Access resources and guidance from career counselors and industry professionals.',
      color: 'text-warning'
    }
  ];

  const stats = [
    { value: '10,000+', label: 'Students Guided', icon: Users },
    { value: '500+', label: 'Career Paths', icon: Compass },
    { value: '95%', label: 'Success Rate', icon: Star },
    { value: '50+', label: 'Industries', icon: Zap }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Software Engineering Student',
      content: 'CareerCompass helped me discover my passion for UX design. The recommendations were spot-on!',
      rating: 5
    },
    {
      name: 'Marcus Johnson',
      role: 'Pre-Med Student',
      content: 'I was torn between medicine and research. The detailed analysis helped me choose the perfect path.',
      rating: 5
    },
    {
      name: 'Elena Rodriguez',
      role: 'Business Graduate',
      content: 'The career insights and growth projections were incredibly detailed and helpful for my planning.',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-background relative py-20 lg:py-32 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-slide-up">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-primary/20">
                  ✨ AI-Powered Career Discovery
                </Badge>
                <h1 className="text-4xl md:text-6xl font-poppins font-bold leading-tight">
                  Discover Your
                  <span className="text-gradient-primary"> Perfect Career </span>
                  Path
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
                  Let our advanced AI analyze your unique strengths, interests, and goals to recommend 
                  the career paths that align perfectly with your potential.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => navigate('/auth')}
                  className="btn-primary text-lg px-8 py-6"
                  size="lg"
                >
                  <span>Start Your Journey</span>
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  variant="outline" 
                  className="btn-glass text-lg px-8 py-6"
                  size="lg"
                  onClick={() => navigate('/careers')}
                >
                  Explore Careers
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-6 pt-8">
                {stats.slice(0, 2).map((stat, index) => (
                  <div key={index} className="text-center lg:text-left">
                    <div className="text-3xl font-bold text-primary">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-float">
              <div className="absolute inset-0 bg-gradient-accent opacity-20 blur-3xl rounded-full"></div>
              <img
                src={heroImage}
                alt="Career Discovery Dashboard"
                className="relative glass-card p-4 w-full h-auto rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-accent/10 text-accent border-accent/20 mb-4">
              How It Works
            </Badge>
            <h2 className="text-3xl md:text-5xl font-poppins font-bold mb-6">
              Your Path to
              <span className="text-gradient-accent"> Career Success</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our comprehensive platform combines advanced AI technology with expert career guidance 
              to help you make informed decisions about your future.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="assessment-card text-center">
                <CardHeader>
                  <div className={`mx-auto p-3 rounded-full bg-muted/20 w-fit ${feature.color}`}>
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <CardTitle className="text-xl font-poppins">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Assessment Preview Section */}
      <section className="py-20 lg:py-32 bg-muted/5">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative animate-float">
              <img
                src={assessmentImage}
                alt="Student Assessment"
                className="glass-card p-4 w-full h-auto rounded-2xl shadow-2xl"
              />
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-success/10 text-success border-success/20">
                  📊 Smart Assessment
                </Badge>
                <h2 className="text-3xl md:text-5xl font-poppins font-bold">
                  Take Our
                  <span className="text-gradient-primary"> Comprehensive </span>
                  Assessment
                </h2>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  Answer carefully crafted questions about your interests, academic strengths, 
                  and personal preferences. Our AI analyzes your responses to create a detailed 
                  career profile just for you.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 rounded-full bg-primary animate-glow"></div>
                  <span className="text-muted-foreground">Personality & Interest Analysis</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 rounded-full bg-accent animate-glow"></div>
                  <span className="text-muted-foreground">Academic Strengths Evaluation</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 rounded-full bg-success animate-glow"></div>
                  <span className="text-muted-foreground">Career Goals Alignment</span>
                </div>
              </div>

              <Button 
                onClick={() => navigate('/auth')}
                className="btn-primary text-lg px-8 py-6"
                size="lg"
              >
                <span>Start Assessment</span>
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-warning/10 text-warning border-warning/20 mb-4">
              ⭐ Success Stories
            </Badge>
            <h2 className="text-3xl md:text-5xl font-poppins font-bold mb-6">
              What Students
              <span className="text-gradient-primary"> Say About Us</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Join thousands of students who have discovered their perfect career paths 
              with CareerCompass.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="assessment-card">
                <CardHeader>
                  <div className="flex items-center space-x-1 mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-primary fill-current" />
                    ))}
                  </div>
                  <CardTitle className="text-lg font-poppins">{testimonial.name}</CardTitle>
                  <CardDescription>{testimonial.role}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground italic">
                    "{testimonial.content}"
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 hero-background">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-5xl font-poppins font-bold">
              Ready to Discover Your
              <span className="text-gradient-primary"> Dream Career</span>?
            </h2>
            <p className="text-xl text-muted-foreground">
              Take the first step towards a fulfilling career. Join thousands of students 
              who have found their perfect path with CareerCompass.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => navigate('/auth')}
                className="btn-primary text-lg px-8 py-6"
                size="lg"
              >
                <span>Get Started Free</span>
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            {/* Final Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-16">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="mx-auto mb-2 p-3 rounded-full bg-primary/10 w-fit">
                    <stat.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;