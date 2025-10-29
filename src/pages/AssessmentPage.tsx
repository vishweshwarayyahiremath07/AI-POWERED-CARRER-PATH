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

  const categoryIcons = {
    interest: Brain,
    subject: BookOpen,
    strength: Target
  };

  const categoryColors = {
    interest: 'bg-accent/10 text-accent border-accent/20',
    subject: 'bg-primary/10 text-primary border-primary/20',
    strength: 'bg-success/10 text-success border-success/20'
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

  const IconComponent = categoryIcons[currentQuestion.category];

  return (
    <div className="min-h-screen hero-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-poppins font-bold text-gradient-primary mb-4">
            Career Assessment
          </h1>
          <p className="text-muted-foreground text-lg">
            Help us understand your interests, strengths, and preferences
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-sm text-muted-foreground">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="progress-glow" />
        </div>

        {/* Question Card */}
        <Card className="assessment-card mb-8">
          <CardHeader>
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 rounded-lg bg-muted/20">
                <IconComponent className="h-6 w-6 text-muted-foreground" />
              </div>
              <Badge className={categoryColors[currentQuestion.category]}>
                {currentQuestion.category.charAt(0).toUpperCase() + currentQuestion.category.slice(1)}
              </Badge>
            </div>
            <CardTitle className="text-xl md:text-2xl font-poppins leading-relaxed">
              {currentQuestion.question}
            </CardTitle>
            {currentQuestion.type === 'multi' && (
              <CardDescription>
                Select all options that apply to you
              </CardDescription>
            )}
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Single Choice */}
            {currentQuestion.type === 'single' && (
              <RadioGroup
                value={currentAnswer?.selectedOptions[0] || ''}
                onValueChange={handleSingleChoice}
              >
                {currentQuestion.options.map((option) => (
                  <div key={option.id} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={option.id} />
                    <Label 
                      htmlFor={option.id} 
                      className="flex-1 cursor-pointer p-3 rounded-lg hover:bg-muted/20 transition-colors"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {/* Multiple Choice */}
            {currentQuestion.type === 'multi' && (
              <div className="space-y-3">
                {currentQuestion.options.map((option) => (
                  <div key={option.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={option.id}
                      checked={currentAnswer?.selectedOptions.includes(option.value) || false}
                      onCheckedChange={(checked) => handleMultiChoice(option.value, checked === true)}
                    />
                    <Label 
                      htmlFor={option.id} 
                      className="flex-1 cursor-pointer p-3 rounded-lg hover:bg-muted/20 transition-colors"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            )}

            {/* Rating Scale */}
            {currentQuestion.type === 'rating' && (
              <div className="space-y-4">
                {/* Visual Rating Scale */}
                <div className="flex justify-between items-center py-4">
                  {currentQuestion.options.map((option, index) => (
                    <button
                      key={option.id}
                      onClick={() => handleRating(option.value)}
                      className={`flex flex-col items-center space-y-2 p-3 rounded-lg transition-all ${
                        currentAnswer?.selectedOptions[0] === option.value
                          ? 'bg-primary/20 text-primary scale-110'
                          : 'hover:bg-muted/20 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <div className="flex space-x-1">
                        {[...Array(index + 1)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${
                              currentAnswer?.selectedOptions[0] === option.value
                                ? 'text-primary fill-current'
                                : 'text-muted-foreground'
                            }`} 
                          />
                        ))}
                      </div>
                      <span className="text-xs font-medium">{option.value}</span>
                    </button>
                  ))}
                </div>

                {/* Rating Labels */}
                <div className="grid grid-cols-1 gap-2">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => handleRating(option.value)}
                      className={`text-left p-3 rounded-lg transition-all ${
                        currentAnswer?.selectedOptions[0] === option.value
                          ? 'bg-primary/20 text-primary border border-primary/30'
                          : 'hover:bg-muted/20 text-muted-foreground border border-transparent'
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
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="btn-glass"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          <Button
            onClick={handleNext}
            disabled={!canProceed() || isSubmitting}
            className="btn-primary"
          >
            {isSubmitting ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
                <span>Analyzing...</span>
              </div>
            ) : currentQuestionIndex === questions.length - 1 ? (
              <div className="flex items-center space-x-2">
                <span>Complete Assessment</span>
                <Target className="ml-2 h-4 w-4" />
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span>Next</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </div>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AssessmentPage;