import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowRight, ArrowLeft, Brain, Target, Star, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import api from '@/services/api.js';

interface Question {
  id: string;
  category: 'interest' | 'subject' | 'strength';
  type: 'single' | 'multi' | 'rating';
  question: string;
  options: Array<{
    id: string;
    label: string;
    value: string;
  }>;
}

interface Answer {
  questionId: string;
  selectedOptions: string[];
  rating?: number;
}

const AssessmentPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Default mock assessment questions (fallback)
  const fallbackQuestions: Question[] = [
    {
      id: '1',
      category: 'interest',
      type: 'multi',
      question: 'Which activities do you find most engaging? (Select all that apply)',
      options: [
        { id: '1a', label: 'Solving complex problems', value: 'problem-solving' },
        { id: '1b', label: 'Creating visual designs', value: 'visual-design' },
        { id: '1c', label: 'Working with people', value: 'people-work' },
        { id: '1d', label: 'Analyzing data and patterns', value: 'data-analysis' },
        { id: '1e', label: 'Building or fixing things', value: 'hands-on' },
        { id: '1f', label: 'Writing and communication', value: 'communication' },
      ]
    },
    {
      id: '2',
      category: 'subject',
      type: 'single',
      question: 'Which subject area do you excel in most?',
      options: [
        { id: '2a', label: 'Mathematics & Logic', value: 'math' },
        { id: '2b', label: 'Science & Technology', value: 'science' },
        { id: '2c', label: 'Arts & Creativity', value: 'arts' },
        { id: '2d', label: 'Language & Literature', value: 'language' },
        { id: '2e', label: 'Social Studies & History', value: 'social' },
        { id: '2f', label: 'Business & Economics', value: 'business' },
      ]
    },
    {
      id: '3',
      category: 'strength',
      type: 'rating',
      question: 'Rate your comfort level with technology and digital tools',
      options: [
        { id: '3a', label: 'Very Uncomfortable', value: '1' },
        { id: '3b', label: 'Uncomfortable', value: '2' },
        { id: '3c', label: 'Neutral', value: '3' },
        { id: '3d', label: 'Comfortable', value: '4' },
        { id: '3e', label: 'Very Comfortable', value: '5' },
      ]
    },
    {
      id: '4',
      category: 'interest',
      type: 'single',
      question: 'What type of work environment motivates you most?',
      options: [
        { id: '4a', label: 'Fast-paced, dynamic startup', value: 'startup' },
        { id: '4b', label: 'Structured corporate environment', value: 'corporate' },
        { id: '4c', label: 'Creative studio or agency', value: 'creative' },
        { id: '4d', label: 'Remote/freelance work', value: 'remote' },
        { id: '4e', label: 'Academic or research setting', value: 'academic' },
        { id: '4f', label: 'Non-profit or social impact', value: 'nonprofit' },
      ]
    },
    {
      id: '5',
      category: 'strength',
      type: 'multi',
      question: 'Which of these skills come naturally to you? (Select all that apply)',
      options: [
        { id: '5a', label: 'Leadership and team management', value: 'leadership' },
        { id: '5b', label: 'Creative problem solving', value: 'creativity' },
        { id: '5c', label: 'Attention to detail', value: 'detail-oriented' },
        { id: '5d', label: 'Public speaking and presentation', value: 'public-speaking' },
        { id: '5e', label: 'Analytical thinking', value: 'analytical' },
        { id: '5f', label: 'Empathy and emotional intelligence', value: 'empathy' },
      ]
    }
  ];

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [questions, setQuestions] = useState<Question[]>(fallbackQuestions);

  // Load questions from backend, fallback to defaults if request fails
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getQuestions();
        if (res?.success && Array.isArray(res.data?.questions)) {
          const mapped: Question[] = res.data.questions.map((q: any, idx: number) => {
            const base = {
              id: String(q.id ?? idx + 1),
              category: ((): 'interest' | 'subject' | 'strength' => {
                const c = String(q.category || '').toLowerCase();
                if (c.includes('interest') || c.includes('openness')) return 'interest';
                if (c.includes('subject')) return 'subject';
                return 'strength';
              })(),
              type: ((): 'single' | 'multi' | 'rating' => {
                switch (q.question_type) {
                  case 'multiple_choice': return 'single';
                  case 'rating': return 'rating';
                  default: return 'single';
                }
              })(),
              question: q.question_text,
              options: [] as any[]
            } as Question;

            // Options mapping
            try {
              const opts = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
              if (Array.isArray(opts)) {
                base.options = opts.map((opt: string, i: number) => ({ id: `${q.id}-${i}`, label: opt, value: String(opt) }));
              } else if (opts && typeof opts === 'object' && 'min' in opts && 'max' in opts) {
                const min = Number(opts.min) || 1; const max = Number(opts.max) || 5;
                const labels: string[] = Array.isArray((opts as any).labels) ? (opts as any).labels : [];
                base.options = Array.from({ length: max - min + 1 }).map((_, i) => {
                  const val = String(min + i);
                  const label = labels[i] || val;
                  return { id: `${q.id}-${val}`, label, value: val };
                });
              }
            } catch {
              // ignore parse errors, leave default
            }
            return base;
          });
          if (mapped.length > 0) setQuestions(mapped);
        }
      } catch (e) {
        // Fallback silently
      }
    };
    load();
  }, []);

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  
  const currentAnswer = answers.find(a => a.questionId === currentQuestion.id);

  const categoryConfig = {
    interest: { icon: Brain, color: 'bg-[#FF6B6B]/10 text-[#FF6B6B] border-[#FF6B6B]/20', accent: 'border-l-[#FF6B6B]' },
    subject: { icon: BookOpen, color: 'bg-[#6C5CE7]/10 text-[#6C5CE7] border-[#6C5CE7]/20', accent: 'border-l-[#6C5CE7]' },
    strength: { icon: Target, color: 'bg-[#00B894]/10 text-[#00B894] border-[#00B894]/20', accent: 'border-l-[#00B894]' }
  };

  const updateAnswer = (questionId: string, selectedOptions: string[], rating?: number) => {
    setAnswers(prev => {
      const existingIndex = prev.findIndex(a => a.questionId === questionId);
      const newAnswer: Answer = { questionId, selectedOptions, rating };
      
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newAnswer;
        return updated;
      } else {
        return [...prev, newAnswer];
      }
    });
  };

  const handleSingleChoice = (value: string) => {
    updateAnswer(currentQuestion.id, [value]);
  };

  const handleMultiChoice = (optionValue: string, checked: boolean) => {
    const current = currentAnswer?.selectedOptions || [];
    const updated = checked 
      ? [...current, optionValue]
      : current.filter(v => v !== optionValue);
    updateAnswer(currentQuestion.id, updated);
  };

  const handleRating = (value: string) => {
    updateAnswer(currentQuestion.id, [value], parseInt(value));
  };

  const canProceed = () => {
    if (!currentAnswer) return false;
    return currentAnswer.selectedOptions.length > 0;
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // 1) Start assessment
      const start = await api.startAssessment();
      const assessmentId = start?.data?.assessmentId;

      // 2) Submit each response
      for (const ans of answers) {
        const qId = parseInt(ans.questionId, 10);
        if (!Number.isFinite(qId)) continue;
        const responseValue = ans.rating != null ? String(ans.rating) : (ans.selectedOptions[0] || '');
        await api.submitResponse(assessmentId, qId, responseValue, { selected: ans.selectedOptions });
      }

      // 3) Complete assessment
      await api.completeAssessment(assessmentId);

      toast({
        title: 'Assessment Complete!',
        description: 'Generating your personalized career recommendations...',
      });

      // 4) Navigate to results with assessment id
      navigate(`/results?assessmentId=${assessmentId}`);
    } catch (e: any) {
      toast({ title: 'Submission failed', description: e?.message || 'Please try again.' });
      setIsSubmitting(false);
    }
  };

  const { icon: IconComponent, color: categoryColor, accent: accentBorder } = categoryConfig[currentQuestion.category];

  return (
    <div className="min-h-screen hero-background py-8">
      <div className="container mx-auto px-4 max-w-4xl pt-12">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in-up">
          <h1 className="text-4xl md:text-5xl font-poppins font-extrabold text-foreground mb-4">
            Career Assessment
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Help us understand your interests, strengths, and preferences to build your unique professional profile.
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm text-muted-foreground font-semibold">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-sm font-bold text-[#6C5CE7]">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
            <div 
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${progress}%`,
                background: 'var(--gradient-primary)',
              }}
            />
          </div>
        </div>

        {/* Question Card */}
        <Card className={`glass-card mb-8 border-l-[6px] ${accentBorder} animate-fade-in-up shadow-2xl`}>
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-4 mb-4">
              <div className="p-3 rounded-2xl bg-white shadow-sm border border-gray-100">
                <IconComponent className="h-6 w-6 text-foreground" />
              </div>
              <Badge className={`${categoryColor} px-3 py-1 font-semibold rounded-lg`}>
                {currentQuestion.category.charAt(0).toUpperCase() + currentQuestion.category.slice(1)}
              </Badge>
            </div>
            <CardTitle className="text-2xl md:text-3xl font-poppins leading-snug text-foreground font-bold">
              {currentQuestion.question}
            </CardTitle>
            {currentQuestion.type === 'multi' && (
              <CardDescription className="text-muted-foreground font-medium mt-2">
                Select all options that apply to you
              </CardDescription>
            )}
          </CardHeader>

          <CardContent className="space-y-4 pt-4">
            {/* Single Choice */}
            {currentQuestion.type === 'single' && (
              <RadioGroup
                value={currentAnswer?.selectedOptions[0] || ''}
                onValueChange={handleSingleChoice}
                className="grid gap-3"
              >
                {currentQuestion.options.map((option) => (
                  <div key={option.id} className="relative flex items-center">
                    <RadioGroupItem value={option.value} id={option.id} className="peer absolute left-4 border-gray-300 text-[#6C5CE7]" />
                    <Label 
                      htmlFor={option.id} 
                      className="flex-1 cursor-pointer pl-12 pr-4 py-4 rounded-2xl hover:bg-[#6C5CE7]/5 transition-all duration-300 text-foreground font-semibold border-2 border-transparent hover:border-[#6C5CE7]/20 peer-data-[state=checked]:border-[#6C5CE7] peer-data-[state=checked]:bg-[#6C5CE7]/5 peer-data-[state=checked]:shadow-md"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {/* Multiple Choice */}
            {currentQuestion.type === 'multi' && (
              <div className="grid gap-3">
                {currentQuestion.options.map((option) => (
                  <div key={option.id} className="relative flex items-center">
                    <Checkbox
                      id={option.id}
                      checked={currentAnswer?.selectedOptions.includes(option.value) || false}
                      onCheckedChange={(checked) => handleMultiChoice(option.value, checked === true)}
                      className="peer absolute left-4 border-gray-300 data-[state=checked]:bg-[#6C5CE7] data-[state=checked]:border-[#6C5CE7]"
                    />
                    <Label 
                      htmlFor={option.id} 
                      className="flex-1 cursor-pointer pl-12 pr-4 py-4 rounded-2xl hover:bg-[#6C5CE7]/5 transition-all duration-300 text-foreground font-semibold border-2 border-transparent hover:border-[#6C5CE7]/20 peer-data-[state=checked]:border-[#6C5CE7] peer-data-[state=checked]:bg-[#6C5CE7]/5 peer-data-[state=checked]:shadow-md"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            )}

            {/* Rating Scale */}
            {currentQuestion.type === 'rating' && (
              <div className="space-y-6 pt-4">
                {/* Visual Rating Scale */}
                <div className="flex justify-between items-center py-4 px-2">
                  {currentQuestion.options.map((option, index) => (
                    <button
                      key={option.id}
                      onClick={() => handleRating(option.value)}
                      className={`flex flex-col items-center space-y-3 p-4 rounded-2xl transition-all duration-300 flex-1 ${
                        currentAnswer?.selectedOptions[0] === option.value
                          ? 'bg-[#6C5CE7]/10 text-[#6C5CE7] scale-110 shadow-lg ring-2 ring-[#6C5CE7]/30'
                          : 'hover:bg-gray-50 text-gray-400 hover:text-gray-600 hover:scale-105'
                      }`}
                    >
                      <div className="flex space-x-0.5">
                        {[...Array(index + 1)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-5 w-5 ${
                              currentAnswer?.selectedOptions[0] === option.value
                                ? 'text-[#FDCB6E] fill-[#FDCB6E] drop-shadow-md'
                                : 'text-gray-300'
                            }`} 
                          />
                        ))}
                      </div>
                      <span className="text-sm font-bold">{option.value}</span>
                    </button>
                  ))}
                </div>

                {/* Rating Labels */}
                <div className="grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => handleRating(option.value)}
                      className={`text-left p-4 rounded-2xl transition-all duration-300 border-2 ${
                        currentAnswer?.selectedOptions[0] === option.value
                          ? 'bg-[#6C5CE7]/5 text-[#6C5CE7] border-[#6C5CE7] font-bold shadow-md'
                          : 'hover:bg-gray-50 text-gray-600 border-transparent hover:border-gray-200'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center pb-20">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="btn-glass px-8 py-6 rounded-2xl font-bold"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Previous
          </Button>

          <Button
            onClick={handleNext}
            disabled={!canProceed() || isSubmitting}
            className="btn-primary px-10 py-6 rounded-2xl shadow-xl font-bold text-lg"
          >
            {isSubmitting ? (
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Analyzing Profile...</span>
              </div>
            ) : currentQuestionIndex === questions.length - 1 ? (
              <div className="flex items-center space-x-2">
                <span>Complete Assessment</span>
                <Target className="ml-2 h-5 w-5" />
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span>Continue</span>
                <ArrowRight className="ml-2 h-5 w-5" />
              </div>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AssessmentPage;