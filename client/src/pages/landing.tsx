import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useIsMobile } from "@/hooks/use-mobile";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import { trackCTA, trackCopy, trackTestimonial, trackFAQ } from "@/lib/analytics";
import { TrendingUp, ArrowRight, Shield, Users, Clock } from "lucide-react";

// Configuration constants
const DATA_PRECO_ATUAL = "R$29,90";
const DATA_PRECO_ANTERIOR = "R$49,90";
const CHECKOUT_URL = "https://pay.kiwify.com.br/OGiDnt2";
const SUPORTE_EMAIL = "suporte@seudominio.com";
const CNPJ = "00.000.000/0000-00";

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  
  // Intersection Observer for stacked testimonials animation
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  
  const isMobile = useIsMobile();
  
  // Initialize scroll tracking
  useScrollTracking();

  const testimonials = [
    {
      name: "Júlia Martins",
      profession: "Cabeleireira",
      location: "São Paulo",
      testimonial: "Usei 3 frases e fechei 7 agendamentos em 2 horas. Nunca tive resultado tão rápido assim!",
      initials: "JM",
      bgColor: "from-primary to-yellow-500",
      photo: "https://morenamulher.com.br/wp-content/uploads/2025/08/juliana.png"
    },
    {
      name: "Marcos Silva",
      profession: "Barbeiro", 
      location: "Rio de Janeiro",
      testimonial: "Copiei, colei e funcionou. Simples assim. Meus clientes respondem muito mais rápido agora.",
      initials: "MS",
      bgColor: "from-blue-500 to-purple-500",
      photo: "https://morenamulher.com.br/wp-content/uploads/2025/08/rafael.webp"
    },
    {
      name: "Rafaela Costa",
      profession: "Designer de Sobrancelhas",
      location: "Belo Horizonte", 
      testimonial: "Aumentei em 40% meus agendamentos só mudando as mensagens. Vale cada centavo!",
      initials: "RC",
      bgColor: "from-pink-500 to-red-500",
      photo: "https://morenamulher.com.br/wp-content/uploads/2025/08/carla.jpg"
    },
    {
      name: "Lucas Ferreira",
      profession: "Clínica de Estética",
      location: "Brasília",
      testimonial: "Eu travava na hora de responder os clientes. Agora tenho sempre a frase certa na ponta da língua.",
      initials: "LF", 
      bgColor: "from-green-500 to-emerald-500",
      photo: "https://morenamulher.com.br/wp-content/uploads/2025/08/ricardo.png"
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

  // Lightbox functionality with focus management
  const openLightbox = useCallback((imageUrl: string) => {
    // Store current focus to restore later
    const activeElement = document.activeElement as HTMLElement;
    setLightboxImage(imageUrl);
    document.body.style.overflow = 'hidden';
    
    // Focus the close button after modal opens
    setTimeout(() => {
      const closeButton = document.querySelector('[data-testid="button-close-lightbox"]') as HTMLElement;
      if (closeButton) {
        closeButton.focus();
      }
    }, 100);
    
    // Store reference to restore focus
    (window as any).lightboxPreviousActive = activeElement;
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxImage(null);
    document.body.style.overflow = 'unset';
    
    // Restore focus to previous element
    const previousActive = (window as any).lightboxPreviousActive;
    if (previousActive && previousActive.focus) {
      setTimeout(() => previousActive.focus(), 100);
    }
    (window as any).lightboxPreviousActive = null;
  }, []);

  // Focus trap and keyboard handling for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxImage) return;
      
      if (e.key === 'Escape') {
        closeLightbox();
        return;
      }
      
      // Focus trap: Tab and Shift+Tab cycling
      if (e.key === 'Tab') {
        const modal = document.querySelector('[data-testid="lightbox-modal"]');
        if (!modal) return;
        
        const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
        
        if (e.shiftKey) {
          // Shift + Tab
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          }
        } else {
          // Tab
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      }
    };

    if (lightboxImage) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [lightboxImage, closeLightbox]);

  // Intersection Observer for testimonial cards animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = parseInt(entry.target.getAttribute('data-index') || '0');
          if (entry.isIntersecting) {
            setVisibleCards(prev => new Set(prev).add(index));
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    cardRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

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
      <section className="pt-24 pb-20 min-h-screen flex items-center">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Desktop: 3 columns | Mobile: stacked */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(560px,640px)_minmax(380px,420px)_minmax(380px,420px)] gap-8 lg:gap-8 items-center justify-center">
            
            {/* Column 1: Text Content */}
            <div className="text-center lg:text-left order-1">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold leading-tight mb-4">
                Transforme seu WhatsApp em uma <span className="gradient-text">Máquina de Vendas</span>: 50 Frases Prontas para Converter
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
                Copie e cole mensagens testadas em campo para gerar respostas, orçamentos e fechamentos em minutos — sem travar no "o que escrever".
              </p>

              <div className="mb-6">
                <Button 
                  onClick={() => openCheckout('hero')}
                  className="bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-bold hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus-visible w-full lg:w-auto"
                  data-testid="button-hero-cta"
                >
                  Quero vender no WhatsApp agora
                </Button>
              </div>

              {/* Microprova social */}
              <div className="flex items-center justify-center lg:justify-start gap-3 mb-4" data-testid="micro-social-proof">
                <div className="flex -space-x-2">
                  <div className="w-10 h-10 rounded-full border-2 border-background overflow-hidden">
                    <img 
                      src="https://morenamulher.com.br/wp-content/uploads/2025/08/01-2.jpg"
                      alt="Cliente satisfeito"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-10 h-10 rounded-full border-2 border-background overflow-hidden">
                    <img 
                      src="https://morenamulher.com.br/wp-content/uploads/2025/08/carla.jpg"
                      alt="Cliente satisfeita"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-10 h-10 rounded-full border-2 border-background overflow-hidden">
                    <img 
                      src="https://morenamulher.com.br/wp-content/uploads/2025/08/mulher.webp"
                      alt="Cliente satisfeita"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-primary font-semibold">+2.000 downloads</span>
                </p>
              </div>

              {/* Badge de garantia */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" data-testid="guarantee-badge">
                <Shield className="w-5 h-5" />
                <span className="text-sm font-medium">Garantia incondicional de 7 dias</span>
              </div>
            </div>

            {/* Column 2: Mockup #1 (Green Phone) */}
            <div className="flex justify-center order-3 lg:order-2">
              <div className="relative group max-w-[420px] w-full" style={{filter: 'drop-shadow(0 0 40px rgba(16, 185, 129, 0.3))'}}>
                <div className="w-full aspect-[9/19] bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-[3rem] border-4 border-emerald-700 p-3 shadow-2xl transform transition-all duration-500 group-hover:scale-105 object-contain" data-testid="mockup-phone-green">
                  <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-20 h-5 bg-emerald-900 rounded-full"></div>
                  
                  <div className="w-full h-full bg-white rounded-[2.5rem] overflow-hidden relative">
                    <div className="h-8 bg-gray-50 flex items-center justify-between px-4 pt-1">
                      <span className="text-xs font-semibold text-gray-800">9:41</span>
                    </div>
                    
                    <img 
                      src="https://morenamulher.com.br/wp-content/uploads/2025/09/agendacheia.jpg"
                      alt="Mockup de conversa no WhatsApp"
                      className="w-full h-full object-contain"
                      loading="eager"
                      width="420"
                      height="880"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Hero Image (IMGTOPO.jpg) */}
            <div className="flex justify-center order-2 lg:order-3">
              <div className="relative max-w-[420px] w-full" style={{filter: 'drop-shadow(0 0 40px rgba(16, 185, 129, 0.2))'}}>
                <img 
                  src="https://morenamulher.com.br/wp-content/uploads/2025/09/IMGTOPO.jpg"
                  alt="Empreendedor sorrindo fechando venda no WhatsApp segurando o celular"
                  className="w-full h-auto object-contain rounded-2xl"
                  loading="eager"
                  width="420"
                  height="auto"
                  data-testid="img-hero-person"
                />
              </div>
            </div>
          </div>

          {/* Mockup #2 (Black Phone) - Below with rotation */}
          <div className="flex justify-center mt-12 lg:mt-16">
            <div className="relative max-w-[340px] w-full transform rotate-3 transition-transform hover:rotate-0 duration-500">
              <div className="w-full aspect-[9/19] bg-gradient-to-br from-slate-900 to-slate-950 rounded-[3rem] border-8 border-slate-700 p-3 shadow-2xl object-contain" data-testid="mockup-phone-black">
                <div className="w-full h-full bg-background rounded-[2rem] p-3 overflow-hidden">
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-border">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-primary-foreground font-semibold text-xs">JM</span>
                      </div>
                      <div>
                        <p className="font-semibold text-sm">João Moreira</p>
                        <p className="text-xs text-muted-foreground">online</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="bg-muted rounded-lg p-2 mr-6">
                      <p className="text-xs">Oi! Gostaria de agendar um horário para corte</p>
                    </div>
                    <div className="bg-primary text-primary-foreground rounded-lg p-2 ml-6">
                      <p className="text-xs">Oi João! 🙋‍♂️ Que bom que você quer agendar! Temos disponibilidade hoje às 14h e 16h. Qual prefere?</p>
                    </div>
                    <div className="bg-muted rounded-lg p-2 mr-6">
                      <p className="text-xs">14h seria perfeito!</p>
                    </div>
                    <div className="bg-primary text-primary-foreground rounded-lg p-2 ml-6">
                      <p className="text-xs">Perfeito! ✅ Seu horário está confirmado para hoje às 14h. Te mando o endereço!</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-3 -left-3 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-semibold animate-bounce">
                +127% conversões
              </div>
              <div className="absolute -bottom-3 -right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold animate-pulse">
                Vendas 24/7
              </div>
            </div>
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

          {/* CTA Secundário após benefícios */}
          <div className="text-center mt-12">
            <Button 
              onClick={() => openCheckout('benefits-section')}
              size="lg"
              className="bg-primary text-primary-foreground px-8 py-6 text-lg font-bold hover:bg-primary/90 transition-colors shadow-lg"
              data-testid="button-benefits-cta"
            >
              Quero transformar meu WhatsApp agora
            </Button>
          </div>
        </div>
      </section>

      {/* Para Quem É Section */}
      <section className="py-24 bg-secondary" data-testid="section-target-audience">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
                Para quem é o <span className="gradient-text">Pack 50 Frases?</span>
              </h2>
              <p className="text-xl text-muted-foreground">
                Se você se identifica com algum desses perfis, este pack foi feito para você
              </p>
            </div>

            <Card className="glass-card">
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-6">
                  {[
                    {
                      icon: "💼",
                      title: "Donos de negócios locais",
                      description: "Salões, clínicas, barbearias, consultórios, estúdios que usam WhatsApp para atender e vender"
                    },
                    {
                      icon: "📱",
                      title: "Profissionais autônomos",
                      description: "Consultores, coaches, personal trainers, terapeutas que dependem do WhatsApp para fechar clientes"
                    },
                    {
                      icon: "⏰",
                      title: "Quem trava na hora de escrever",
                      description: "Você sabe vender pessoalmente, mas na hora de digitar no WhatsApp fica sem palavras"
                    },
                    {
                      icon: "📈",
                      title: "Quem quer vender mais rápido",
                      description: "Você já vende pelo WhatsApp mas quer acelerar conversões e ter respostas prontas na ponta dos dedos"
                    }
                  ].map((item, index) => (
                    <div key={index} className="flex gap-4" data-testid={`target-item-${index}`}>
                      <div className="text-4xl flex-shrink-0">{item.icon}</div>
                      <div>
                        <h3 className="text-lg font-heading font-semibold mb-2">{item.title}</h3>
                        <p className="text-muted-foreground text-sm">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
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

            {/* CTA após conteúdo */}
            <div className="text-center mt-12">
              <Button 
                onClick={() => openCheckout('content-section')}
                size="lg"
                className="bg-primary text-primary-foreground px-8 py-6 text-lg font-bold hover:bg-primary/90 transition-colors shadow-lg"
                data-testid="button-content-cta"
              >
                Quero acessar agora
              </Button>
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
                        <div className="w-16 h-16 rounded-full mx-auto mb-4 overflow-hidden border-2 border-primary/20 shadow-lg">
                          <img 
                            src={testimonial.photo}
                            alt={`Foto de ${testimonial.name}`}
                            className="w-full h-full object-cover object-center rounded-full"
                            loading="lazy"
                            data-testid={`img-testimonial-${testimonial.initials.toLowerCase()}`}
                          />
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

      {/* What People Are Saying Section */}
      <section id="o-que-estao-falando" className="py-24 bg-[#0b0f1a]">
        <div className="container mx-auto px-4 max-w-[840px]">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-6">
              O que estão <span className="gradient-text">falando por aí</span>
            </h2>
            
            {/* Trust Bar */}
            <div className="mb-8">
              <p className="text-sm text-white/60 mb-3">
                Prints ilustrativos. Substituiremos por depoimentos verificados de clientes.
              </p>
              <div className="inline-flex items-center gap-2 bg-[#1a1d23] px-4 py-2 rounded-full border border-primary/20">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-white">+127% conversas | +401% vendas</span>
                <span className="text-xs text-white/60">(prints reais)</span>
              </div>
            </div>
          </div>

          {/* Stacked Testimonial Cards */}
          <div className="space-y-8 md:space-y-12">
            {[
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo6.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo4-1.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo5.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo1-1.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo2-1.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo3-1.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo1.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo2.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo3.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo4.png",
              "https://morenamulher.com.br/wp-content/uploads/2025/08/depo5.webp"
            ].map((imageUrl, index) => (
              <div key={index}>
                <article
                  ref={(el) => cardRefs.current[index] = el}
                  data-index={index}
                  className={`group cursor-pointer transition-all duration-700 ${
                    visibleCards.has(index)
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-3'
                  }`}
                  onClick={() => openLightbox(imageUrl)}
                  onKeyDown={(e) => e.key === 'Enter' && openLightbox(imageUrl)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Depoimento – Visualizar print de comentário de cliente ${index + 1}`}
                  data-testid={`testimonial-image-${index}`}
                >
                  <div className="bg-[#1a1d23] border border-white/10 rounded-2xl p-4 md:p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:border-primary/30">
                    <img
                      src={imageUrl}
                      alt={`Depoimento – Print de comentário de cliente ${index + 1}`}
                      className="w-full h-auto object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
                      loading="lazy"
                      decoding="async"
                      style={{ aspectRatio: 'auto' }}
                    />
                  </div>
                </article>
                
                {/* CTA between every 3 cards */}
                {(index + 1) % 3 === 0 && index < 10 && (
                  <div className="text-center py-8">
                    <Button
                      onClick={() => openCheckout('testimonials-inline-cta')}
                      variant="ghost"
                      className="text-primary hover:text-primary/80 text-sm font-medium group transition-all duration-300"
                      data-testid={`inline-cta-${Math.floor(index / 3)}`}
                    >
                      Quero vender pelo WhatsApp
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Final CTA */}
          <div className="text-center mt-16">
            <Button
              onClick={() => openCheckout('testimonials-final-cta')}
              className="bg-primary text-primary-foreground px-8 py-4 rounded-full text-lg font-semibold hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl focus-visible"
              data-testid="button-testimonials-final-cta"
            >
              Quero as 50 Frases Campeãs
            </Button>
          </div>
        </div>

        {/* Lightbox Modal */}
        {lightboxImage && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            aria-describedby="lightbox-description"
            data-testid="lightbox-modal"
          >
            <div 
              className="relative max-w-4xl max-h-[90vh] p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sr-only">
                <h2 id="lightbox-title">Visualização ampliada da imagem</h2>
                <p id="lightbox-description">Print de comentário de cliente em tamanho maior. Use ESC ou o botão fechar para sair.</p>
              </div>
              
              <img
                src={lightboxImage}
                alt="Print de comentário de cliente - visualização ampliada"
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                data-testid="lightbox-image"
                style={{ aspectRatio: 'auto' }}
              />
              
              <Button
                onClick={closeLightbox}
                className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70 p-2 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Fechar visualização"
                data-testid="button-close-lightbox"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </Button>
            </div>
          </div>
        )}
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
                Preço de lançamento • Por tempo limitado
              </div>
              
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
                Comece a vender <span className="gradient-text">hoje mesmo</span>
              </h2>
            </div>

            <Card className="bg-card border-2 border-primary/20 mb-8" data-testid="card-pricing">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="text-muted-foreground line-through text-2xl mb-2">De {DATA_PRECO_ANTERIOR}</div>
                  <div className="text-6xl font-heading font-bold gradient-text mb-2" data-testid="text-price">{DATA_PRECO_ATUAL}</div>
                  <div className="text-lg text-primary font-semibold">💰 Economia de R$20 hoje!</div>
                  <div className="text-sm text-muted-foreground mt-2">pagamento único • sem mensalidades</div>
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

      {/* Mobile Sticky CTA Bar */}
      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border shadow-lg p-4 md:hidden" data-testid="sticky-cta-mobile">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">Pack 50 Frases</span>
              <span className="text-lg font-bold gradient-text">{DATA_PRECO_ATUAL}</span>
            </div>
            <Button 
              onClick={() => openCheckout('sticky-mobile')}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors shadow-lg"
              data-testid="button-sticky-mobile-cta"
            >
              Quero agora
            </Button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 mb-8" data-testid="footer-grid">
            <div>
              <h3 className="font-heading font-bold text-lg gradient-text mb-4">Pack 50 Frases</h3>
              <p className="text-muted-foreground text-sm">
                Mensagens prontas para vender mais pelo WhatsApp
              </p>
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

    </div>
  );
}
