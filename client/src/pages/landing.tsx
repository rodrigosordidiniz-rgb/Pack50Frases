import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import { trackCTA, trackCopy, trackTestimonial, trackFAQ } from "@/lib/analytics";
import { insertLeadSchema, type InsertLead } from "@shared/schema";
import { z } from "zod";

// Configuration constants
const DATA_PRECO_ATUAL = "R$29,90";
const CHECKOUT_URL = "https://seu-checkout-aqui.com";
const SUPORTE_EMAIL = "suporte@seudominio.com";
const CNPJ = "00.000.000/0000-00";

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [emailPopupOpen, setEmailPopupOpen] = useState(false);
  const [hasShownPopup, setHasShownPopup] = useState(false);
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Initialize scroll tracking
  useScrollTracking();

  const testimonials = [
    {
      name: "Júlia Martins",
      profession: "Cabeleireira",
      location: "São Paulo",
      testimonial: "Usei 3 frases e fechei 7 agendamentos em 2 horas. Nunca tive resultado tão rápido assim!",
      initials: "JM",
      bgColor: "from-primary to-yellow-500"
    },
    {
      name: "Marcos Silva",
      profession: "Barbeiro", 
      location: "Rio de Janeiro",
      testimonial: "Copiei, colei e funcionou. Simples assim. Meus clientes respondem muito mais rápido agora.",
      initials: "MS",
      bgColor: "from-blue-500 to-purple-500"
    },
    {
      name: "Rafaela Costa",
      profession: "Designer de Sobrancelhas",
      location: "Belo Horizonte", 
      testimonial: "Aumentei em 40% meus agendamentos só mudando as mensagens. Vale cada centavo!",
      initials: "RC",
      bgColor: "from-pink-500 to-red-500"
    },
    {
      name: "Lucas Ferreira",
      profession: "Clínica de Estética",
      location: "Brasília",
      testimonial: "Eu travava na hora de responder os clientes. Agora tenho sempre a frase certa na ponta da língua.",
      initials: "LF", 
      bgColor: "from-green-500 to-emerald-500"
    }
  ];

  // Copy demo message functionality
  const copyDemoMessage = useCallback(async () => {
    const message = "Oi [NOME]! 😊 Vi que você tem interesse no nosso serviço. Que tal marcarmos um horário para conversarmos melhor? Tenho disponibilidade hoje e amanhã!";
    
    try {
      await navigator.clipboard.writeText(message);
      trackCopy();
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = message;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      trackCopy();
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    }
  }, []);

  // Testimonial navigation
  const nextTestimonial = useCallback(() => {
    const newIndex = (currentTestimonial + 1) % testimonials.length;
    setCurrentTestimonial(newIndex);
    trackTestimonial(newIndex, testimonials[newIndex].name);
  }, [currentTestimonial, testimonials]);

  const prevTestimonial = useCallback(() => {
    const newIndex = (currentTestimonial - 1 + testimonials.length) % testimonials.length;
    setCurrentTestimonial(newIndex);
    trackTestimonial(newIndex, testimonials[newIndex].name);
  }, [currentTestimonial, testimonials]);

  // Auto-play testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      const newIndex = (currentTestimonial + 1) % testimonials.length;
      setCurrentTestimonial(newIndex);
      trackTestimonial(newIndex, testimonials[newIndex].name);
    }, 5000);
    return () => clearInterval(interval);
  }, [currentTestimonial, testimonials]);

  // Scroll animations
  useEffect(() => {
    const handleScrollAnimations = () => {
      const elements = document.querySelectorAll('.fade-in');
      
      elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
          element.classList.add('visible');
        }
      });
    };

    window.addEventListener('scroll', handleScrollAnimations);
    handleScrollAnimations(); // Initial check

    return () => window.removeEventListener('scroll', handleScrollAnimations);
  }, []);

  const openCheckout = (source: string) => {
    trackCTA(source, 'Quero as 50 Frases');
    window.open(CHECKOUT_URL, '_blank');
  };

  // Email capture form
  const emailForm = useForm<InsertLead>({
    resolver: zodResolver(insertLeadSchema.extend({
      email: z.string().email('E-mail inválido')
    })),
    defaultValues: {
      email: '',
      source: 'popup'
    }
  });

  // Lead capture mutation
  const createLeadMutation = useMutation({
    mutationFn: async (data: InsertLead) => {
      return apiRequest('POST', '/api/leads', data);
    },
    onSuccess: () => {
      toast({
        title: "🎉 Sucesso!",
        description: "Você receberá 3 frases gratuitas no seu e-mail em poucos minutos!"
      });
      setEmailPopupOpen(false);
      emailForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Não foi possível capturar seu e-mail. Tente novamente.",
        variant: "destructive"
      });
    }
  });

  const handleEmailSubmit = (data: InsertLead) => {
    createLeadMutation.mutate(data);
  };

  // Popup trigger logic - show after 15 seconds or 50% scroll
  useEffect(() => {
    if (hasShownPopup) return;

    let timeoutId: NodeJS.Timeout;
    let hasTriggeredByScroll = false;

    // Time-based trigger (15 seconds)
    timeoutId = setTimeout(() => {
      if (!hasTriggeredByScroll) {
        setEmailPopupOpen(true);
        setHasShownPopup(true);
      }
    }, 15000);

    // Scroll-based trigger (50% of page)
    const handleScroll = () => {
      const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
      
      if (scrollPercent >= 50 && !hasTriggeredByScroll) {
        hasTriggeredByScroll = true;
        clearTimeout(timeoutId);
        setEmailPopupOpen(true);
        setHasShownPopup(true);
        window.removeEventListener('scroll', handleScroll);
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [hasShownPopup]);

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4">
          <nav className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="text-xl font-heading font-bold gradient-text">Pack 50 Frases</div>
            </div>
            
            {!isMobile && (
              <div className="hidden md:flex items-center space-x-8">
                <a href="#beneficios" className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible">Benefícios</a>
                <a href="#como-funciona" className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible">Como Funciona</a>
                <a href="#conteudo" className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible">Conteúdo</a>
                <a href="#depoimentos" className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible">Depoimentos</a>
                <a href="#garantia" className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible">Garantia</a>
                <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible">FAQ</a>
              </div>
            )}

            <Button 
              onClick={() => openCheckout('header')}
              className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors focus-visible"
              data-testid="button-header-cta"
            >
              Quero as 50 Frases
            </Button>

            {/* Mobile menu button */}
            {isMobile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2"
                aria-label="Toggle menu"
                data-testid="button-mobile-menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              </Button>
            )}
          </nav>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border">
              <div className="flex flex-col space-y-4">
                <a href="#beneficios" className="text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>Benefícios</a>
                <a href="#como-funciona" className="text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>Como Funciona</a>
                <a href="#conteudo" className="text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>Conteúdo</a>
                <a href="#depoimentos" className="text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>Depoimentos</a>
                <a href="#garantia" className="text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>Garantia</a>
                <a href="#faq" className="text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Floating CTA Button */}
      <Button 
        onClick={() => openCheckout('floating')}
        className="floating-button bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 focus-visible"
        aria-label="Comprar agora"
        data-testid="button-floating-cta"
      >
        Comprar agora
      </Button>

      {/* Hero Section */}
      <section className="pt-24 pb-16 min-h-screen flex items-center">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary border border-primary/20 mb-6">
                <span className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse"></span>
                Preço de lançamento por tempo limitado
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold leading-tight mb-6">
                Copie e Cole: <span className="gradient-text">50 Frases Campeãs</span> de Vendas no WhatsApp
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
                Mensagens prontas para destravar respostas, agendar e vender hoje — sem travar no branco.
              </p>

              <ul className="space-y-4 mb-8" data-testid="list-hero-benefits">
                <li className="flex items-center text-lg">
                  <svg className="w-6 h-6 text-primary mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                  Prontas para copiar e colar
                </li>
                <li className="flex items-center text-lg">
                  <svg className="w-6 h-6 text-primary mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                  Funcionam em salões, clínicas, barbearias e serviços locais
                </li>
                <li className="flex items-center text-lg">
                  <svg className="w-6 h-6 text-primary mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                  Aumente respostas, agendamentos e ticket
                </li>
              </ul>

              <Button 
                onClick={() => openCheckout('hero')}
                className="bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus-visible"
                data-testid="button-hero-cta"
              >
                Quero vender pelo WhatsApp
              </Button>
            </div>

            <div className="flex justify-center">
              {/* Mockup of phone with WhatsApp messages */}
              <div className="relative">
                <div className="w-80 h-[640px] bg-card rounded-[3rem] border-8 border-secondary p-4 shadow-2xl" data-testid="mockup-phone">
                  <div className="w-full h-full bg-background rounded-[2rem] p-4 overflow-hidden">
                    {/* Phone header */}
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-primary-foreground font-semibold">JM</span>
                        </div>
                        <div>
                          <p className="font-semibold">João Moreira</p>
                          <p className="text-xs text-muted-foreground">online</p>
                        </div>
                      </div>
                    </div>

                    {/* Chat messages */}
                    <div className="space-y-3" data-testid="chat-messages">
                      <div className="bg-muted rounded-lg p-3 mr-8">
                        <p className="text-sm">Oi! Gostaria de agendar um horário para corte</p>
                      </div>
                      <div className="bg-primary text-primary-foreground rounded-lg p-3 ml-8">
                        <p className="text-sm">Oi João! 🙋‍♂️ Que bom que você quer agendar! Temos disponibilidade hoje às 14h e 16h. Qual prefere?</p>
                      </div>
                      <div className="bg-muted rounded-lg p-3 mr-8">
                        <p className="text-sm">14h seria perfeito!</p>
                      </div>
                      <div className="bg-primary text-primary-foreground rounded-lg p-3 ml-8">
                        <p className="text-sm">Perfeito! ✅ Seu horário está confirmado para hoje às 14h. Te mando o endereço!</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating elements around phone */}
                <div className="absolute -top-4 -left-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold animate-bounce">
                  +127% conversões
                </div>
                <div className="absolute -bottom-4 -right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold animate-pulse">
                  Vendas 24/7
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Bar */}
      <section className="py-12 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center text-center">
            <div className="flex -space-x-2 mb-4 md:mb-0 md:mr-6" data-testid="avatars-social-proof">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-yellow-500 rounded-full border-2 border-background flex items-center justify-center">
                <span className="text-primary-foreground font-semibold text-sm">AM</span>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full border-2 border-background flex items-center justify-center">
                <span className="text-white font-semibold text-sm">RC</span>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-red-500 rounded-full border-2 border-background flex items-center justify-center">
                <span className="text-white font-semibold text-sm">JS</span>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full border-2 border-background flex items-center justify-center">
                <span className="text-white font-semibold text-sm">LF</span>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full border-2 border-background flex items-center justify-center">
                <span className="text-white font-semibold text-sm">+</span>
              </div>
            </div>
            <p className="text-muted-foreground" data-testid="text-social-proof">
              <span className="text-primary font-semibold">Mais de 2.000 profissionais</span> já aplicaram mensagens como estas para converter no WhatsApp
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="beneficios" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              Por que usar o <span className="gradient-text">Pack 50 Frases?</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Transforme seu WhatsApp em uma máquina de vendas com mensagens testadas e aprovadas
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="grid-benefits">
            {[
              {
                icon: (
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                  </svg>
                ),
                title: "Pare de travar",
                description: "Adeus tela em branco. Mensagens prontas para qualquer situação."
              },
              {
                icon: (
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                  </svg>
                ),
                title: "Vendas mais rápidas",
                description: "Frases de alta resposta que aceleram o processo de conversão."
              },
              {
                icon: (
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                ),
                title: "Sem soar forçado",
                description: "Tom humano e direto que constrói confiança genuína."
              },
              {
                icon: (
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                  </svg>
                ),
                title: "Serve no seu nicho",
                description: "Adapte em 5 segundos para qualquer tipo de serviço local."
              },
              {
                icon: (
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                ),
                title: "Urgência do bem",
                description: "Gatilhos mentais éticos que respeitam seu cliente."
              },
              {
                icon: (
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                ),
                title: "Mensurável",
                description: "Teste e compare resultados para otimizar suas vendas."
              }
            ].map((benefit, index) => (
              <Card key={index} className="glass-card hover:scale-105 transition-all duration-300 fade-in" data-testid={`card-benefit-${index}`}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-4">
                    {benefit.icon}
                  </div>
                  <h3 className="text-xl font-heading font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="como-funciona" className="py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              Como <span className="gradient-text">Funciona</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Em 4 passos simples você estará vendendo mais pelo WhatsApp
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12" data-testid="grid-steps">
            {[
              { step: "1", title: "Acesse o pack", description: "Receba acesso imediato após a compra" },
              { step: "2", title: "Escolha a frase", description: "Selecione por situação: primeiro contato, follow-up, urgência..." },
              { step: "3", title: "Personalize", description: "Troque 1-2 palavras: nome, serviço, unidade" },
              { step: "4", title: "Cole e converta", description: "Envie no WhatsApp e acompanhe os resultados" }
            ].map((item, index) => (
              <div key={index} className="text-center fade-in" data-testid={`step-${index}`}>
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-foreground">{item.step}</span>
                </div>
                <h3 className="text-xl font-heading font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>

          {/* Demo Section */}
          <div className="max-w-2xl mx-auto">
            <Card className="bg-card border border-border" data-testid="card-demo">
              <CardContent className="p-6">
                <h3 className="text-lg font-heading font-semibold mb-4">🎯 Experimente agora:</h3>
                <div className="bg-background rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground mb-2">Frase para primeiro contato:</p>
                  <p className="text-foreground" data-testid="text-demo-message">
                    "Oi [NOME]! 😊 Vi que você tem interesse no nosso serviço. Que tal marcarmos um horário para conversarmos melhor? Tenho disponibilidade hoje e amanhã!"
                  </p>
                </div>
                <Button 
                  onClick={copyDemoMessage}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors focus-visible"
                  data-testid="button-copy-demo"
                >
                  📋 Copiar frase
                </Button>
                <span 
                  className={`ml-3 text-primary text-sm transition-opacity ${copyFeedback ? 'opacity-100' : 'opacity-0'}`}
                  data-testid="text-copy-feedback"
                >
                  Copiado! ✅
                </span>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section id="conteudo" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              O que você <span className="gradient-text">recebe</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              50 frases organizadas por situação + bônus exclusivos
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12" data-testid="grid-content">
            {[
              { title: "Abertura/Primeiro contato", count: "10", description: "Para iniciar conversas e despertar interesse dos clientes" },
              { title: "Reengajamento/Follow-up", count: "10", description: "Para reativar clientes que pararam de responder" },
              { title: "Urgência/Últimas vagas", count: "8", description: "Para criar senso de urgência sem soar desesperado" },
              { title: "Upsell/Valor agregado", count: "8", description: "Para oferecer serviços adicionais e aumentar o ticket" },
              { title: "Objeções comuns", count: "7", description: "Para lidar com dúvidas e resistências dos clientes" },
              { title: "Recuperação de agendamento", count: "7", description: "Para reconquistar clientes que cancelaram ou faltaram" }
            ].map((item, index) => (
              <Card key={index} className="bg-card border border-border hover:border-primary/50 transition-colors fade-in" data-testid={`card-content-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-heading font-semibold">{item.title}</h3>
                    <span className="bg-primary text-primary-foreground px-2 py-1 rounded text-sm font-semibold">{item.count}</span>
                  </div>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <h3 className="text-2xl font-heading font-semibold mb-6">🎁 Bônus inclusos:</h3>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto" data-testid="grid-bonus">
              <Card className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20">
                <CardContent className="p-6">
                  <h4 className="text-lg font-heading font-semibold mb-2">Mini guia de tom e variações</h4>
                  <p className="text-muted-foreground">Dicas para adaptar o estilo de comunicação ao seu público</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20">
                <CardContent className="p-6">
                  <h4 className="text-lg font-heading font-semibold mb-2">Checklist anti-ban básico</h4>
                  <p className="text-muted-foreground">Práticas para evitar bloqueios no WhatsApp Business</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="depoimentos" className="py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              O que dizem nossos <span className="gradient-text">clientes</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Resultados reais de profissionais que transformaram suas vendas
            </p>
          </div>

          <div className="relative max-w-4xl mx-auto" data-testid="testimonials-container">
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-300"
                style={{ transform: `translateX(-${currentTestimonial * 100}%)` }}
                data-testid="testimonials-track"
              >
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    <Card className="bg-card border border-border text-center">
                      <CardContent className="p-8">
                        <div className={`w-16 h-16 bg-gradient-to-br ${testimonial.bgColor} rounded-full mx-auto mb-4 flex items-center justify-center`}>
                          <span className="text-white font-bold text-lg">{testimonial.initials}</span>
                        </div>
                        <blockquote className="text-lg italic mb-4">
                          "{testimonial.testimonial}"
                        </blockquote>
                        <div className="text-primary font-semibold">{testimonial.name}</div>
                        <div className="text-muted-foreground text-sm">{testimonial.profession} • {testimonial.location}</div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation buttons */}
            <Button
              onClick={prevTestimonial}
              variant="outline"
              size="icon"
              className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-primary text-primary-foreground w-10 h-10 rounded-full hover:bg-primary/90 transition-colors focus-visible"
              aria-label="Depoimento anterior"
              data-testid="button-prev-testimonial"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
              </svg>
            </Button>
            <Button
              onClick={nextTestimonial}
              variant="outline"
              size="icon"
              className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-primary text-primary-foreground w-10 h-10 rounded-full hover:bg-primary/90 transition-colors focus-visible"
              aria-label="Próximo depoimento"
              data-testid="button-next-testimonial"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
              </svg>
            </Button>

            {/* Dots indicator */}
            <div className="flex justify-center space-x-2 mt-8" data-testid="testimonial-dots">
              {testimonials.map((_, index) => (
                <Button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-colors p-0 ${
                    currentTestimonial === index ? 'bg-primary' : 'bg-muted'
                  }`}
                  data-testid={`dot-testimonial-${index}`}
                  aria-label={`Ir para depoimento ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Target Audience Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              <span className="gradient-text">Para quem é</span> este pack?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Profissionais que vendem serviços locais e querem converter mais pelo WhatsApp
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="grid-audience">
            {[
              { emoji: "✂️", title: "Cabeleireiras(os)", description: "Cortes, coloração, tratamentos" },
              { emoji: "👁️", title: "Design de Sobrancelhas", description: "Micropigmentação, henna, design" },
              { emoji: "🪒", title: "Barbearias", description: "Cortes masculinos, barba, bigode" },
              { emoji: "💆", title: "Clínicas de Estética", description: "Limpeza, massagens, tratamentos" },
              { emoji: "💄", title: "Consultoras", description: "Makeup, vendas, consultoria" },
              { emoji: "🔧", title: "Prestadores Locais", description: "Serviços diversos, assistência" }
            ].map((item, index) => (
              <Card key={index} className="bg-card border border-border text-center hover:border-primary/50 transition-colors fade-in" data-testid={`card-audience-${index}`}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">{item.emoji}</span>
                  </div>
                  <h3 className="text-lg font-heading font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Guarantee Section */}
      <section id="garantia" className="py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Card className="glass-card border-2 border-primary/20" data-testid="card-guarantee">
              <CardContent className="p-8">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                </div>
                
                <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
                  <span className="gradient-text">Garantia incondicional</span> de 7 dias
                </h2>
                
                <p className="text-xl text-muted-foreground mb-6">
                  Teste o pack por 7 dias. Se não aumentar suas vendas, devolvemos 100% do seu dinheiro. Sem perguntas, sem burocracias.
                </p>
                
                <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
                  <p className="text-primary font-semibold">
                    ✅ Risco zero para você • Garantia total para nós
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <div className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-primary/10 text-primary border border-primary/20 mb-6">
                <span className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse"></span>
                Oferta por tempo limitado
              </div>
              
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
                Comece a vender <span className="gradient-text">hoje mesmo</span>
              </h2>
            </div>

            <Card className="bg-card border-2 border-primary/20 mb-8" data-testid="card-pricing">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="text-muted-foreground line-through text-lg mb-2">De R$79,90</div>
                  <div className="text-5xl font-heading font-bold gradient-text mb-2" data-testid="text-price">{DATA_PRECO_ATUAL}</div>
                  <div className="text-muted-foreground">pagamento único</div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8 text-sm" data-testid="grid-features">
                  {[
                    "Acesso imediato",
                    "Atualizações incluídas", 
                    "50 frases testadas",
                    "Garantia de 7 dias"
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center">
                      <svg className="w-5 h-5 text-primary mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                      </svg>
                      {feature}
                    </div>
                  ))}
                </div>

                <Button 
                  onClick={() => openCheckout('pricing')}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-lg text-xl font-bold hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus-visible mb-4"
                  data-testid="button-main-cta"
                >
                  🚀 Quero as 50 Frases
                </Button>

                <p className="text-sm text-muted-foreground">
                  🔒 Pagamento 100% seguro • Cartão, Pix ou Boleto
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              Dúvidas <span className="gradient-text">frequentes</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Tire suas dúvidas antes de começar a vender mais
            </p>
          </div>

          <div className="max-w-3xl mx-auto" data-testid="faq-accordion">
            <Accordion type="single" collapsible className="w-full">
              {[
                {
                  question: "Como recebo o pack?",
                  answer: "Acesso imediato por link após a confirmação do pagamento. Você receberá um e-mail com as instruções de acesso."
                },
                {
                  question: "Serve para meu nicho?",
                  answer: "Sim! As frases são adaptáveis a qualquer serviço local: salões, clínicas, barbearias, consultoras, prestadores de serviços, etc."
                },
                {
                  question: "Posso personalizar as frases?",
                  answer: "Claro! É só trocar 1-2 palavras: nome do cliente, tipo de serviço, nome do seu negócio. As frases são feitas para serem adaptadas."
                },
                {
                  question: "E se eu não gostar?",
                  answer: "Garantia incondicional de 7 dias. Se não aumentar suas vendas, devolvemos 100% do valor. Sem perguntas, sem burocracias."
                },
                {
                  question: "Recebo atualizações?",
                  answer: "Sim! Atualizações e novas frases estão incluídas nesta edição. Você será notificado por e-mail quando houver novidades."
                },
                {
                  question: "Como funciona o suporte?",
                  answer: `Suporte por e-mail: ${SUPORTE_EMAIL}. Respondemos em até 24 horas.`
                },
                {
                  question: "Posso usar com minha equipe?",
                  answer: "Sim! Você pode compartilhar as frases com sua equipe. Ideal para padronizar o atendimento e aumentar as vendas de todos."
                },
                {
                  question: "Como evitar bloqueios no WhatsApp?",
                  answer: "Incluímos um checklist básico anti-ban com práticas seguras. As frases são naturais e não ativam filtros de spam."
                }
              ].map((item, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="bg-card rounded-lg border border-border mb-4" data-testid={`faq-item-${index}`}>
                  <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/20 focus-visible">
                    <span className="font-semibold text-left">{item.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4 text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8" data-testid="footer-grid">
            <div>
              <h3 className="font-heading font-bold text-lg gradient-text mb-4">Pack 50 Frases</h3>
              <p className="text-muted-foreground text-sm">
                Mensagens prontas para vender mais pelo WhatsApp
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Links</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors block">Termos de Uso</a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors block">Privacidade</a>
                <a href={`mailto:${SUPORTE_EMAIL}`} className="text-muted-foreground hover:text-foreground transition-colors block">Suporte</a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contato</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>{SUPORTE_EMAIL}</p>
                <p>CNPJ: {CNPJ}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Produto</h4>
              <div className="space-y-2 text-sm">
                <a href="#beneficios" className="text-muted-foreground hover:text-foreground transition-colors block">Benefícios</a>
                <a href="#depoimentos" className="text-muted-foreground hover:text-foreground transition-colors block">Depoimentos</a>
                <a href="#garantia" className="text-muted-foreground hover:text-foreground transition-colors block">Garantia</a>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-8 text-center">
            <p className="text-muted-foreground text-sm" data-testid="text-copyright">
              © 2024 Pack 50 Frases. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

      {/* Email Capture Popup */}
      <Dialog open={emailPopupOpen} onOpenChange={setEmailPopupOpen}>
        <DialogContent className="sm:max-w-md mx-4" data-testid="email-popup">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-heading font-bold gradient-text">
              🎁 3 Frases GRÁTIS
            </DialogTitle>
            <DialogDescription className="text-center text-muted-foreground">
              Deixe seu e-mail e receba 3 frases campeãs para testar agora mesmo!
            </DialogDescription>
          </DialogHeader>
          
          <Form {...emailForm}>
            <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="space-y-4">
              <FormField
                control={emailForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">E-mail</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Seu melhor e-mail"
                        type="email"
                        className="text-center"
                        data-testid="input-email-capture"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="w-full bg-primary text-primary-foreground py-3 text-lg font-bold hover:bg-primary/90 transition-all duration-300"
                disabled={createLeadMutation.isPending}
                data-testid="button-email-submit"
              >
                {createLeadMutation.isPending ? "Enviando..." : "🚀 Quero as 3 Frases GRÁTIS"}
              </Button>
              
              <p className="text-xs text-muted-foreground text-center">
                Sem spam. Cancelar a qualquer momento.
              </p>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
