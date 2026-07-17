import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Compass, Star, Users, Zap, Target, Brain, TrendingUp, Sparkles, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Matching',
      description: 'Advanced ML algorithms match your profile with 500+ careers',
      gradient: 'from-[#6C5CE7] to-[#a855f7]',
      borderColor: 'border-t-[#6C5CE7]'
    },
    {
      icon: Target,
      title: 'Smart Assessment',
      description: 'Adaptive questions tailored to your unique strengths',
      gradient: 'from-[#FF6B6B] to-[#FFA07A]',
      borderColor: 'border-t-[#FF6B6B]'
    },
    {
      icon: TrendingUp,
      title: 'Growth Insights',
      description: 'Real market data on salary, demand, and career paths',
      gradient: 'from-[#00B894] to-[#55efc4]',
      borderColor: 'border-t-[#00B894]'
    },
    {
      icon: Users,
      title: 'Expert Support',
      description: 'Connect with career counselors and industry mentors',
      gradient: 'from-[#FDCB6E] to-[#f9ca24]',
      borderColor: 'border-t-[#FDCB6E]'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Software Engineering Student',
      content: 'APEX Arc helped me discover my passion for UX design. The recommendations were spot-on!',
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
    <div className="min-h-screen bg-background overflow-hidden selection:bg-primary/20">
      {/* ── Hero Section (Asymmetrical Split) ── */}
      <section className="relative pt-12 pb-32 lg:pt-24 lg:pb-40 overflow-hidden">
        {/* Animated gradient blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="deco-blob w-[600px] h-[600px] bg-[#6C5CE7]/10 -top-40 -right-20 animate-breathe" />
          <div className="deco-blob w-[500px] h-[500px] bg-[#FF6B6B]/10 top-1/2 -left-40 animate-breathe animation-delay-2000" />
          <div className="deco-blob w-[400px] h-[400px] bg-[#00B894]/8 bottom-0 right-1/4 animate-breathe animation-delay-4000" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="space-y-8 max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
              <div className="inline-block animate-fade-in-up">
                <Badge className="bg-[#6C5CE7]/10 text-[#6C5CE7] border-[#6C5CE7]/20 text-sm px-4 py-2 font-medium rounded-full shadow-sm">
                  <Sparkles className="w-4 h-4 mr-2 inline" />
                  Next-Gen Career Intelligence
                </Badge>
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-poppins font-extrabold leading-[1.1] animate-fade-in-up stagger-1">
                Design Your <br className="hidden lg:block" />
                <span className="text-gradient">Future Path</span>
              </h1>
              
              <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed animate-fade-in-up stagger-2 max-w-xl mx-auto lg:mx-0">
                Stop guessing. Let our advanced AI analyze your unique profile and connect you with high-growth careers you are genuinely wired for.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2 animate-fade-in-up stagger-3">
                <Button 
                  onClick={() => navigate('/auth')}
                  className="btn-primary text-lg px-8 py-7 rounded-2xl"
                >
                  <span>Start Free Assessment</span>
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  onClick={() => navigate('/careers')}
                  className="btn-glass text-lg px-8 py-7 rounded-2xl"
                >
                  Explore Careers
                </Button>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-8 pt-8 animate-fade-in-up stagger-4">
                <div className="flex -space-x-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-12 h-12 rounded-full border-2 border-white bg-gray-100 overflow-hidden shadow-sm">
                      <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" />
                    </div>
                  ))}
                </div>
                <div className="text-sm">
                  <div className="flex items-center gap-1 text-[#FDCB6E] mb-0.5">
                    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <span className="font-semibold text-foreground">10,000+</span> matches made
                </div>
              </div>
            </div>

            {/* Right Content - 3D Interactive Mockup */}
            <div className="relative hidden lg:block animate-slide-in-right stagger-2 perspective-1000">
              <div className="relative w-full aspect-square max-w-[600px] mx-auto animate-float3d">
                {/* Main Dashboard Panel */}
                <div className="absolute inset-4 glass-card rounded-[2rem] p-6 border-white/60 shadow-2xl z-10 flex flex-col gap-4">
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <h3 className="font-bold text-xl">Your AI Match</h3>
                      <p className="text-sm text-muted-foreground">Based on your cognitive profile</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-[#6C5CE7]/10 flex items-center justify-center text-[#6C5CE7]">
                      <Zap className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center text-white shrink-0">
                      <Target className="w-8 h-8" />
                    </div>
                    <div className="flex-grow">
                      <h4 className="font-bold text-lg">Product Manager</h4>
                      <div className="w-full bg-gray-100 h-2 rounded-full mt-2">
                        <div className="bg-[#6C5CE7] h-2 rounded-full w-[94%]" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#6C5CE7]">94%</div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Starting Salary</p>
                      <p className="font-bold text-xl">$85k - $110k</p>
                      <div className="flex items-center text-[#00B894] text-xs mt-1 font-medium">
                        <TrendingUp className="w-3 h-3 mr-1" /> +12% YoY
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Market Demand</p>
                      <p className="font-bold text-xl">Very High</p>
                      <div className="flex items-center text-[#6C5CE7] text-xs mt-1 font-medium">
                        15k+ Openings
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-auto space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-[#00B894]" /> Strong leadership traits detected
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-[#00B894]" /> Analytical thinking match
                    </div>
                  </div>
                </div>

                {/* Floating Elements behind and around */}
                <div className="absolute -top-6 -right-6 w-32 h-32 glass-panel rounded-2xl z-0 animate-pulse animation-delay-2000" />
                <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-gradient-accent rounded-full opacity-20 blur-3xl z-0 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="py-24 px-4 bg-white relative z-20 rounded-t-[3rem] shadow-[0_-20px_40px_rgba(0,0,0,0.02)] border-t border-gray-100">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-poppins font-bold mb-4 text-foreground">
              Why Choose <span className="text-gradient">APEX Arc?</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We replace guesswork with data. Get actionable insights powered by cutting-edge AI and real market trends.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className={`group relative bg-white border border-gray-100 ${feature.borderColor} border-t-[3px] rounded-3xl p-8 transition-all duration-400 card-hover-lift animate-fade-in-up stagger-${idx + 1}`}
              >
                <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${feature.gradient} text-white mb-6 shadow-xl shadow-gray-200/50 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-32 px-4 bg-gray-50/50 relative overflow-hidden">
        {/* Subtle mesh background */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.015] mix-blend-overlay"></div>
        <div className="container mx-auto max-w-5xl relative z-10">
          <h2 className="text-4xl md:text-5xl font-poppins font-bold text-center mb-20 text-foreground">
            3 Steps to Your <span className="text-gradient">Perfect Career</span>
          </h2>

          <div className="space-y-8">
            {[
              { num: 1, title: 'Take the Cognitive Assessment', desc: 'Answer 50 intelligently-designed questions that map your interests, innate skills, and personality traits to professional archetypes.' },
              { num: 2, title: 'Deep AI Analysis', desc: 'Our advanced algorithm processes your data through a neural network trained on millions of successful career trajectories and real-time market data.' },
              { num: 3, title: 'Get Your Action Plan', desc: 'Receive a curated list of high-match careers, complete with salary projections, skill gap analysis, and a step-by-step roadmap to get there.' }
            ].map((step, idx) => (
              <div key={idx} className={`flex gap-6 items-start group animate-fade-in-up stagger-${idx + 1} p-6 rounded-3xl hover:bg-white transition-colors duration-300 hover:shadow-xl hover:shadow-primary/5 border border-transparent hover:border-gray-100`}>
                <div className="flex-shrink-0 relative">
                  <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-primary text-white font-black text-xl shadow-xl shadow-primary/20 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    {step.num}
                  </div>
                  {idx < 2 && (
                    <div className="absolute top-[4.5rem] left-1/2 -translate-x-1/2 w-0.5 h-16 bg-gradient-to-b from-primary/30 to-transparent" />
                  )}
                </div>
                <div className="flex-grow pt-2">
                  <h3 className="text-2xl font-bold text-foreground mb-3">{step.title}</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-32 px-4 bg-white relative">
        <div className="absolute -left-40 top-40 w-96 h-96 bg-[#FF6B6B]/5 rounded-full blur-3xl" />
        <div className="absolute right-0 bottom-20 w-80 h-80 bg-[#6C5CE7]/5 rounded-full blur-3xl" />
        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-poppins font-bold mb-4 text-foreground">
              Success Stories from Our <span className="text-gradient">Community</span>
            </h2>
            <p className="text-lg text-muted-foreground">Real students, real results</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <div key={idx} className={`group bg-gray-50/80 border border-gray-100 rounded-3xl p-8 transition-all duration-400 card-hover-lift animate-fade-in-up stagger-${idx + 1}`}>
                <div className="text-[#6C5CE7]/20 text-6xl font-serif leading-none h-10 -mt-2 mb-4">"</div>
                <div className="flex gap-1 mb-6">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FDCB6E] text-[#FDCB6E]" />
                  ))}
                </div>
                <p className="text-gray-700 mb-8 leading-relaxed font-medium">"{testimonial.content}"</p>
                <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-md">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="py-24 px-4 relative overflow-hidden m-4 lg:m-8 rounded-[3rem] shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #6C5CE7 0%, #a855f7 35%, #FF6B6B 70%, #FFA07A 100%)'
        }}
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="deco-blob w-[500px] h-[500px] bg-white/10 -bottom-40 -left-40 animate-breathe" />
          <div className="deco-blob w-[400px] h-[400px] bg-white/10 -top-40 -right-40 animate-breathe animation-delay-2000" />
        </div>

        <div className="container mx-auto max-w-4xl relative z-10 text-center space-y-10 py-12">
          <h2 className="text-5xl md:text-7xl font-poppins font-extrabold text-white leading-tight">
            Ready to Discover Your <br />
            <span className="text-[#FDCB6E]">True Potential?</span>
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Join 10,000+ students who found their perfect career path with APEX Arc. It takes just 5 minutes to change your future.
          </p>
          
          <Button 
            onClick={() => navigate('/auth')}
            className="bg-white text-[#6C5CE7] hover:bg-gray-50 text-lg px-12 py-8 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.03] border-none font-bold"
          >
            Get Started For Free
            <ArrowRight className="ml-3 h-6 w-6" />
          </Button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-12 border-t border-gray-100 bg-white">
        <div className="container mx-auto px-4 text-center text-sm text-gray-400 font-medium">
          © 2026 APEX Arc. All rights reserved. Designed with precision.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;