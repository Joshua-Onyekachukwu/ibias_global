import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Zap, 
  Shield, 
  Users, 
  Globe, 
  Check, 
  ArrowRight, 
  Star, 
  ShoppingCart, 
  Heart, 
  Store, 
  CreditCard, 
  Play, 
  Target, 
  Brain, 
  Database, 
  Clock, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight,
  Award,
  Sparkles,
  Rocket,
  Building2,
  Stethoscope,
  Banknote,
  Lightbulb,
  Smartphone,
  Headphones,
  MessageSquare
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const Landing = () => {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Hero Section Component
  const HeroSection = () => (
    <section className="relative isolate flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900 overflow-hidden">


      {/* Animated background elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/30 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-500/30 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000"></div>
      </div>

      {/* Content */}
      <motion.div
        initial={{opacity: 0, y: 40}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.7, ease: 'easeOut'}}
        className="text-center px-6 sm:px-16 lg:px-24 max-w-5xl relative z-10"
      >
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          transition={{delay: 0.3, duration: 0.5}}
          className="mb-8 flex justify-center"
        >
          <span className="inline-flex items-center rounded-full bg-blue-500/10 backdrop-blur-sm px-6 py-3 text-sm font-medium text-blue-200 ring-1 ring-inset ring-blue-500/30 border border-blue-400/30">
            <Sparkles className="h-4 w-4 mr-2 text-blue-400" />
            Trusted by 500+ Enterprise Customers
          </span>
        </motion.div>

        <h1 className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl leading-tight mb-6">
          Transform Your Data Into
          <span className="block mt-2 bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            Actionable Insights
          </span>
        </h1>
        
        <p className="mt-6 text-lg text-blue-100 sm:text-xl max-w-3xl mx-auto leading-relaxed">
          AI-powered business intelligence that helps you make smarter decisions, predict customer behavior, and drive 
          <span className="text-blue-300 font-semibold"> 40% more revenue growth</span> with real-time insights.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
          <motion.div
            whileHover={{scale: 1.05}}
            whileTap={{scale: 0.95}}
          >
            <Link
              to="/auth"
              className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-300 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-xl hover:shadow-blue-500/25"
            >
              <span className="relative text-lg flex items-center">
                Start Free Trial 
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform"/>
              </span>
            </Link>
          </motion.div>

          <motion.button
            whileHover={{scale: 1.05}}
            whileTap={{scale: 0.95}}
            className="group inline-flex items-center px-8 py-4 text-lg font-semibold text-white bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-xl border border-white/20 transition-all duration-300 shadow-lg"
          >
            <Play className="h-5 w-5 text-blue-300 mr-3 group-hover:text-white transition-colors"/>
            <span className="relative">
              Watch Demo
            </span>
          </motion.button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-blue-200 text-sm">
          <div className="flex items-center">
            <CheckCircle2 className="h-4 w-4 mr-2 text-green-400" />
            14-day free trial
          </div>
          <div className="flex items-center">
            <CheckCircle2 className="h-4 w-4 mr-2 text-green-400" />
            No setup fees
          </div>
          <div className="flex items-center">
            <CheckCircle2 className="h-4 w-4 mr-2 text-green-400" />
            Cancel anytime
          </div>
        </div>
      </motion.div>
    </section>
  );

  // Features Section Component
  const FeaturesSection = () => {
    const features = [
      {
        name: 'AI-Powered Insights',
        description: 'Advanced machine learning algorithms analyze your data patterns and provide actionable recommendations in real-time.',
        icon: Brain,
        color: 'from-blue-500 to-indigo-500',
        bgColor: 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20'
      },
      {
        name: 'Predictive Analytics',
        description: 'Stay ahead of market trends with our sophisticated forecasting models that predict customer behavior.',
        icon: TrendingUp,
        color: 'from-emerald-500 to-teal-500',
        bgColor: 'from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20'
      },
      {
        name: 'Real-Time Processing',
        description: 'Process millions of data points instantly with our lightning-fast analytics engine built for enterprise scale.',
        icon: Zap,
        color: 'from-amber-500 to-orange-500',
        bgColor: 'from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20'
      },
      {
        name: 'Enterprise Security',
        description: 'Bank-level encryption, SOC 2 compliance, and advanced security protocols protect your sensitive data.',
        icon: Shield,
        color: 'from-purple-500 to-pink-500',
        bgColor: 'from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20'
      },
      {
        name: 'Smart Integrations',
        description: 'Connect with 100+ platforms seamlessly. From Shopify to Salesforce, we integrate with your existing tools.',
        icon: Globe,
        color: 'from-cyan-500 to-blue-500',
        bgColor: 'from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20'
      },
      {
        name: 'Team Collaboration',
        description: 'Share insights, create custom reports, and collaborate with your team in real-time with advanced permissions.',
        icon: Users,
        color: 'from-rose-500 to-pink-500',
        bgColor: 'from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20'
      },
    ];

    return (
      <div id="features" className="relative overflow-hidden bg-white dark:bg-gray-900 py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 relative">
          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-y-16 gap-x-8 sm:gap-y-20 lg:mx-0 lg:max-w-none lg:grid-cols-2 lg:items-center mb-20">
            <motion.div
              className="lg:pr-8"
              initial={{opacity: 0, y: 50}}
              whileInView={{opacity: 1, y: 0}}
              transition={{duration: 0.6}}
              viewport={{once: true}}
            >
              <motion.div
                initial={{opacity: 0, y: 20}}
                whileInView={{opacity: 1, y: 0}}
                transition={{duration: 0.6}}
                viewport={{once: true}}
                className="inline-flex items-center rounded-full px-6 py-3 text-sm font-medium bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 text-blue-700 dark:text-blue-300 mb-8"
              >
                <Rocket className="h-4 w-4 mr-2" />
                AI-Powered Business Intelligence
              </motion.div>

              <motion.h2
                className="mt-6 text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl"
                initial={{opacity: 0}}
                whileInView={{opacity: 1}}
                transition={{delay: 0.3}}
                viewport={{once: true}}
              >
                Transform how you <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">understand</span> your business
              </motion.h2>

              <motion.p
                className="mt-8 text-lg leading-8 text-gray-600 dark:text-gray-300"
                initial={{opacity: 0}}
                whileInView={{opacity: 1}}
                transition={{delay: 0.4}}
                viewport={{once: true}}
              >
                Our AI-powered platform analyzes your business data in real-time, providing actionable insights that drive growth and optimize operations across every department.
              </motion.p>
            </motion.div>

            <motion.div
              className="relative"
              initial={{opacity: 0, x: 50}}
              whileInView={{opacity: 1, x: 0}}
              transition={{duration: 0.6}}
              viewport={{once: true}}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-blue-900 shadow-xl ring-1 ring-gray-900/10">
                <img
                  className="object-cover w-full h-full opacity-90"
                  src="https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop"
                  alt="IBIAS Dashboard Preview"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/50 to-transparent"></div>
              </div>
            </motion.div>
          </div>

          <div className="mx-auto max-w-2xl lg:max-w-none">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
            >
              {features.map((feature, idx) => (
                <motion.div
                  key={feature.name}
                  className={`relative group rounded-2xl p-8 transition-all duration-300 bg-gradient-to-br ${feature.bgColor} border border-white/50 dark:border-gray-700/50 hover:shadow-xl`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                  <div className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-r ${feature.color} shadow-lg mb-6`}>
                    <feature.icon className="h-7 w-7 text-white" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    {feature.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    );
  };

  // Industries Section Component
  const IndustriesSection = () => {
    const industries = [
      {
        icon: ShoppingCart,
        title: "E-commerce Excellence",
        description: "Boost conversion rates by 40% and reduce cart abandonment with AI-driven customer insights and personalized recommendations.",
        features: ["Conversion optimization", "Customer segmentation", "Inventory forecasting", "Personalized recommendations"],
        image: "https://images.pexels.com/photos/230544/pexels-photo-230544.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
        stats: { metric: "40%", label: "Conversion Increase" },
        color: "from-blue-500 to-cyan-500",
        bgColor: "from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20"
      },
      {
        icon: Stethoscope,
        title: "Healthcare Innovation",
        description: "Improve patient outcomes by 35% with predictive analytics for treatment optimization and resource management.",
        features: ["Patient analytics", "Resource optimization", "Outcome prediction", "Treatment insights"],
        image: "https://images.pexels.com/photos/40568/medical-appointment-doctor-healthcare-40568.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
        stats: { metric: "35%", label: "Better Outcomes" },
        color: "from-emerald-500 to-teal-500",
        bgColor: "from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20"
      },
      {
        icon: Building2,
        title: "Retail Revolution",
        description: "Increase foot traffic by 50% and optimize inventory with location-based analytics and demand forecasting.",
        features: ["Foot traffic analysis", "Demand forecasting", "Store performance", "Customer journey mapping"],
        image: "https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
        stats: { metric: "50%", label: "Traffic Boost" },
        color: "from-purple-500 to-pink-500",
        bgColor: "from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20"
      },
      {
        icon: Banknote,
        title: "Financial Intelligence",
        description: "Reduce fraud by 60% and optimize portfolios with advanced risk modeling and real-time transaction monitoring.",
        features: ["Risk modeling", "Fraud detection", "Portfolio optimization", "Compliance monitoring"],
        image: "https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
        stats: { metric: "60%", label: "Fraud Reduction" },
        color: "from-amber-500 to-orange-500",
        bgColor: "from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20"
      }
    ];

    return (
      <section id="industries" className="py-24 bg-gray-50 dark:bg-gray-800 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-3 text-sm font-medium text-blue-700 dark:text-blue-300 mb-8">
                <Target className="h-4 w-4 mr-2" />
                Industry Solutions
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Built for <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Every Industry</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
                From e-commerce to healthcare, IBIAS adapts to your industry's unique needs with proven results and specialized insights
              </p>
            </motion.div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {industries.map((industry, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`group relative bg-gradient-to-br ${industry.bgColor} rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-white/50 dark:border-gray-700/50`}
                whileHover={{ y: -6, scale: 1.01 }}
              >
                <div className="relative h-56">
                  <img 
                    src={industry.image} 
                    alt={industry.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                  
                  <div className="absolute top-6 right-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{industry.stats.metric}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">{industry.stats.label}</div>
                  </div>
                  
                  <div className="absolute bottom-6 left-6">
                    <div className={`bg-gradient-to-r ${industry.color} w-14 h-14 rounded-xl flex items-center justify-center shadow-lg`}>
                      <industry.icon className="h-7 w-7 text-white" />
                    </div>
                  </div>
                </div>
                
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{industry.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed text-lg">{industry.description}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {industry.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center">
                        <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${industry.color} mr-3`}></div>
                        <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // Enhanced Testimonials Section Component
  const TestimonialsSection = () => {
    const testimonials = [
      {
        id: 1,
        quote: "IBIAS transformed our decision-making process completely. The AI insights are incredibly accurate and actionable. We saw immediate improvements in our conversion rates.",
        author: "Sarah Johnson",
        role: "CEO",
        company: "TechStart Inc.",
        achievement: "40% conversion increase",
        image: "https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face",
        rating: 5
      },
      {
        id: 2,
        quote: "The predictive insights helped us reduce inventory costs significantly while improving customer satisfaction. The ROI was evident within the first quarter.",
        author: "Michael Chen",
        role: "Head of Analytics",
        company: "RetailCorp",
        achievement: "25% cost reduction",
        image: "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face",
        rating: 5
      },
      {
        id: 3,
        quote: "Best investment we've made in years. The AI recommendations completely changed our marketing strategy and doubled our campaign effectiveness.",
        author: "Emily Rodriguez",
        role: "Marketing Director",
        company: "GrowthCo",
        achievement: "2x campaign effectiveness",
        image: "https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face",
        rating: 5
      },
      {
        id: 4,
        quote: "The real-time analytics dashboard gives us insights we never had before. Our team can now make data-driven decisions instantly.",
        author: "David Park",
        role: "Operations Manager",
        company: "LogiFlow",
        achievement: "50% faster decisions",
        image: "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face",
        rating: 5
      },
      {
        id: 5,
        quote: "IBIAS helped us identify patterns in our customer behavior that we completely missed. The fraud detection alone saved us millions.",
        author: "Lisa Thompson",
        role: "Risk Manager",
        company: "SecureBank",
        achievement: "60% fraud reduction",
        image: "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face",
        rating: 5
      }
    ];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);

    useEffect(() => {
      const interval = setInterval(() => {
        handleNext();
      }, 5000);
      return () => clearInterval(interval);
    }, [currentIndex]);

    const handleNext = () => {
      setDirection(1);
      setCurrentIndex((prevIndex) =>
        prevIndex + 1 === testimonials.length ? 0 : prevIndex + 1
      );
    };

    const handlePrevious = () => {
      setDirection(-1);
      setCurrentIndex((prevIndex) =>
        prevIndex - 1 < 0 ? testimonials.length - 1 : prevIndex - 1
      );
    };

    const handleDotClick = (index) => {
      setDirection(index > currentIndex ? 1 : -1);
      setCurrentIndex(index);
    };

    const slideVariants = {
      hiddenRight: { x: "100%", opacity: 0 },
      hiddenLeft: { x: "-100%", opacity: 0 },
      visible: { x: "0", opacity: 1, transition: { duration: 0.5, ease: "easeInOut" } },
      exit: { x: direction === 1 ? "-100%" : "100%", opacity: 0, transition: { duration: 0.5, ease: "easeInOut" } }
    };

    return (
      <section id="testimonials" className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900 py-24 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000"></div>
        </div>

        <div className="mx-auto max-w-7xl px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mx-auto max-w-3xl text-center mb-16"
          >
            <span className="inline-flex items-center rounded-full bg-blue-500/10 backdrop-blur-sm px-6 py-3 text-sm font-medium text-blue-200 ring-1 ring-inset ring-blue-500/30 mb-8">
              <Star className="h-4 w-4 mr-2 text-blue-400" />
              Client Success Stories
            </span>
            <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl mb-6">
              Trusted by <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">industry leaders</span>
            </h2>
            <p className="text-xl leading-8 text-blue-100">
              See how our customers are achieving remarkable results with IBIAS
            </p>
          </motion.div>

          <div className="relative">
            <div className="relative h-[450px] w-full overflow-hidden rounded-2xl">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentIndex}
                  custom={direction}
                  variants={slideVariants}
                  initial={direction === 1 ? "hiddenRight" : "hiddenLeft"}
                  animate="visible"
                  exit="exit"
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="relative h-full w-full max-w-5xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl border border-white/20"></div>
                    <div className="relative h-full flex flex-col justify-center p-8 sm:p-12 lg:p-16">
                      <div className="flex mb-8">
                        {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                          <Star key={i} className="h-6 w-6 text-yellow-400 fill-current" />
                        ))}
                      </div>
                      
                      <blockquote className="text-xl leading-8 text-white sm:text-2xl sm:leading-9 mb-8">
                        <p className="relative">
                          "{testimonials[currentIndex].quote}"
                        </p>
                      </blockquote>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                        <div className="flex items-center gap-x-4">
                          <img
                            src={testimonials[currentIndex].image}
                            alt={testimonials[currentIndex].author}
                            className="h-16 w-16 rounded-full object-cover ring-2 ring-white/20"
                          />
                          <div>
                            <div className="font-bold text-white text-lg">{testimonials[currentIndex].author}</div>
                            <div className="text-blue-200">{testimonials[currentIndex].role}</div>
                            <div className="text-blue-300 text-sm">{testimonials[currentIndex].company}</div>
                          </div>
                        </div>
                        <div className="text-center sm:text-right">
                          <div className="bg-gradient-to-r from-green-400 to-emerald-400 text-gray-900 px-4 py-2 rounded-full font-bold text-lg">
                            {testimonials[currentIndex].achievement}
                          </div>
                          <div className="text-blue-200 text-sm mt-2">Result Achieved</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <button
              onClick={handlePrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 backdrop-blur-sm p-3 text-white shadow-lg hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500 z-10 transition-all duration-300"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 backdrop-blur-sm p-3 text-white shadow-lg hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500 z-10 transition-all duration-300"
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            <div className="mt-8 flex justify-center gap-3">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleDotClick(index)}
                  className={`h-3 w-3 rounded-full transition-all duration-300 ${
                    index === currentIndex 
                      ? 'bg-white scale-125' 
                      : 'bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  };

  // Pricing Section Component
  const PricingSection = () => {
    const pricingPlans = [
      {
        name: "Starter",
        price: "0",
        description: "Perfect for small teams getting started",
        features: [
          "Up to 3 data integrations",
          "Basic analytics dashboard",
          "Email support",
          "Up to 10K data points/month",
          "Standard reports"
        ],
        limitations: ["Limited AI insights", "No team collaboration"],
        cta: "Start Free",
        color: "from-gray-500 to-gray-600",
        bgColor: "from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700"
      },
      {
        name: "AppSumo Lifetime Deal",
        price: "59",
        originalPrice: "588",
        description: "🔥 Limited Time: Lifetime access for a one-time payment",
        features: [
          "✨ LIFETIME ACCESS - No recurring fees",
          "Unlimited data integrations",
          "Advanced AI insights & recommendations",
          "Priority support",
          "Custom reports & dashboards",
          "Team collaboration (up to 5 users)",
          "Up to 1M data points/month",
          "Advanced forecasting & predictions",
          "API access",
          "Shopify & WooCommerce integrations",
          "Real-time analytics",
          "Export capabilities"
        ],
        popular: true,
        appsumo: true,
        savings: "90% OFF",
        cta: "Get Lifetime Deal",
        color: "from-orange-500 to-red-500",
        bgColor: "from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20",
        badge: "🔥 APPSUMO EXCLUSIVE"
      },
      {
        name: "Professional",
        price: "49",
        description: "For growing businesses that need more",
        features: [
          "Unlimited integrations",
          "Advanced analytics & AI insights",
          "Priority support",
          "Custom reports & dashboards",
          "Team collaboration (up to 10 users)",
          "Up to 500K data points/month",
          "Advanced forecasting",
          "API access"
        ],
        cta: "Start 14-day trial",
        color: "from-blue-500 to-indigo-500",
        bgColor: "from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20"
      },
      {
        name: "Enterprise",
        price: "Custom",
        description: "For large organizations with complex needs",
        features: [
          "Everything in Professional",
          "Unlimited team members",
          "Dedicated success manager",
          "Custom integrations & white-labeling",
          "SLA guarantee (99.9% uptime)",
          "Advanced security & compliance",
          "Unlimited data points",
          "Custom training & onboarding",
          "24/7 phone support"
        ],
        cta: "Contact Sales",
        color: "from-purple-500 to-pink-500",
        bgColor: "from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20"
      }
    ];

    return (
      <div id="pricing" className="relative isolate bg-white dark:bg-gray-900 px-6 py-24 lg:px-8">
        {/* AppSumo Banner */}
        <div className="mx-auto max-w-7xl px-6 lg:px-8 mb-12">
          <motion.div
            initial={{opacity: 0, y: -20}}
            whileInView={{opacity: 1, y: 0}}
            transition={{duration: 0.6}}
            viewport={{once: true}}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 p-8 text-center"
          >
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative">
              <div className="flex items-center justify-center mb-4">
                <span className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-bold text-white">
                  🔥 APPSUMO EXCLUSIVE DEAL
                </span>
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">
                Limited Time: 90% OFF Lifetime Access
              </h3>
              <p className="text-xl text-white/90 mb-4">
                Get IBIAS for life at just $59 (normally $588/year) - Only 500 licenses available!
              </p>
              <div className="flex items-center justify-center gap-4 text-white">
                <span className="text-lg">⏰ Ends in:</span>
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1 font-mono font-bold">
                  7 DAYS
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mx-auto max-w-7xl px-6 lg:px-8 relative">
          <motion.div
            initial={{opacity: 0, y: 20}}
            whileInView={{opacity: 1, y: 0}}
            transition={{duration: 0.6}}
            viewport={{once: true}}
            className="mx-auto max-w-4xl text-center"
          >
            <div className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-3 text-sm font-medium text-blue-700 dark:text-blue-300 mb-8">
              <CreditCard className="h-4 w-4 mr-2" />
              Pricing Plans
            </div>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
              Plans that grow with your <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">business</span>
            </h1>
            <p className="mt-8 text-xl leading-8 text-gray-600 dark:text-gray-300">
              Choose the plan that scales with your business needs and unlock the power of AI-driven insights.
            </p>
          </motion.div>

          <motion.div
            initial={{opacity: 0}}
            whileInView={{opacity: 1}}
            transition={{duration: 0.6, delay: 0.2}}
            viewport={{once: true}}
            className="mx-auto mt-16 grid max-w-md grid-cols-1 gap-8 lg:max-w-7xl lg:grid-cols-4"
          >
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                whileHover={{y: -6, scale: 1.01}}
                className={`
                  relative group flex flex-col justify-between rounded-2xl p-8 shadow-lg ring-1 ring-gray-200 dark:ring-gray-700 transition-all duration-300
                  ${plan.appsumo ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white scale-110 shadow-2xl ring-orange-300' : 
                    plan.popular ? 'bg-gradient-to-br from-gray-900 to-blue-900 dark:from-gray-800 dark:to-blue-800 text-white scale-105 shadow-xl' : 
                    `bg-gradient-to-br ${plan.bgColor} text-gray-900 dark:text-white`}
                `}
              >
                <div>
                  {plan.appsumo && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="inline-flex items-center rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 px-6 py-2 text-sm font-bold text-gray-900 shadow-lg animate-pulse">
                        🔥 {plan.savings}
                      </span>
                    </div>
                  )}
                  {plan.popular && !plan.appsumo && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-400 to-indigo-400 px-6 py-2 text-sm font-bold text-white shadow-lg">
                        <Star className="h-4 w-4 mr-1"/>
                        Most Popular
                      </span>
                    </div>
                  )}

                  <h3 className="text-2xl font-bold mb-3">{plan.name}</h3>
                  <p className="text-sm mb-8 opacity-80">{plan.description}</p>

                  <div className="mb-8 flex items-baseline gap-x-2">
                    {plan.originalPrice && (
                      <span className="text-lg font-semibold line-through opacity-60">
                        ${plan.originalPrice}
                      </span>
                    )}
                    <span className={`text-5xl font-bold ${plan.appsumo || plan.popular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                      {plan.price === 'Custom' ? 'Custom' : `$${plan.price}`}
                    </span>
                    {plan.price !== 'Custom' && (
                      <span className={`text-lg font-semibold ${plan.appsumo || plan.popular ? 'text-gray-300' : 'text-gray-600 dark:text-gray-400'}`}>
                        {plan.appsumo ? '/lifetime' : '/month'}
                      </span>
                    )}
                  </div>

                  <ul role="list" className="space-y-4 mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start">
                        <Check
                          className={`h-5 w-5 flex-shrink-0 mt-0.5 mr-3 ${plan.appsumo || plan.popular ? 'text-green-400' : 'text-green-500'}`}
                          aria-hidden="true"
                        />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                    {plan.limitations && plan.limitations.map((limitation) => (
                      <li key={limitation} className="flex items-start opacity-60">
                        <div className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 border border-gray-400 rounded-full"></div>
                        <span className="text-gray-500 line-through text-sm">
                          {limitation}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <motion.div
                  whileHover={{scale: 1.05}}
                  whileTap={{scale: 0.95}}
                  className="mt-auto"
                >
                  <Link
                    to="/auth"
                    className={`
                      block rounded-xl px-6 py-4 text-center text-lg font-bold leading-6 transition-all duration-300 shadow-lg
                      ${plan.appsumo
                        ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 hover:from-yellow-500 hover:to-orange-500 shadow-yellow-500/25 animate-pulse'
                        : plan.popular
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:from-blue-600 hover:to-indigo-600 shadow-blue-500/25'
                        : `bg-gradient-to-r ${plan.color} text-white hover:shadow-xl`
                      }
                    `}
                  >
                    {plan.cta}
                  </Link>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>

          {/* AppSumo Trust Indicators */}
          <motion.div
            initial={{opacity: 0, y: 20}}
            whileInView={{opacity: 1, y: 0}}
            transition={{duration: 0.6, delay: 0.4}}
            viewport={{once: true}}
            className="mt-16 text-center"
          >
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Why 10,000+ businesses trust IBIAS
              </h3>
              <div className="grid md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-green-600 mb-2">60-Day</div>
                  <div className="text-gray-600 dark:text-gray-300">Money-back guarantee</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600 mb-2">2-Min</div>
                  <div className="text-gray-600 dark:text-gray-300">Setup time</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-600 mb-2">24/7</div>
                  <div className="text-gray-600 dark:text-gray-300">Customer support</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  // Additional Features Section
  const AdditionalFeaturesSection = () => (
    <section className="py-24 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <span className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-3 text-sm font-medium text-blue-700 dark:text-blue-300 mb-8">
              <Lightbulb className="h-4 w-4 mr-2" />
              Why Choose IBIAS
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Everything you need to <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">succeed</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              From seamless integrations to 24/7 support, we provide all the tools and resources your business needs to thrive
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: Smartphone,
              title: "Mobile First",
              description: "Access your insights anywhere with our responsive mobile app and progressive web application."
            },
            {
              icon: Headphones,
              title: "24/7 Support",
              description: "Get help when you need it with our round-the-clock customer support and dedicated success managers."
            },
            {
              icon: Database,
              title: "Secure & Compliant",
              description: "Enterprise-grade security with SOC 2, GDPR, and HIPAA compliance to protect your sensitive data."
            },
            {
              icon: MessageSquare,
              title: "Expert Consultation",
              description: "Work with our data scientists and business analysts to optimize your analytics strategy."
            }
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="text-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
              whileHover={{ y: -4 }}
            >
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <feature.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 overflow-hidden transition-colors duration-300">
      <Navbar isTransparent />
      
      <HeroSection />
      <FeaturesSection />
      <IndustriesSection />
      <TestimonialsSection />
      <AdditionalFeaturesSection />
      <PricingSection />

      {/* Enhanced CTA Section */}
      <section className="py-24 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/30 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-500/30 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000"></div>
        </div>
        
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">
              Ready to Transform Your Business?
            </h2>
            <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto leading-relaxed">
              Join thousands of businesses already using IBIAS to make smarter, data-driven decisions and drive unprecedented growth.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/auth"
                  className="group bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-10 py-5 rounded-xl font-bold text-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-xl hover:shadow-blue-500/25 flex items-center justify-center"
                >
                  Start Your Free Trial
                  <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
              <motion.button 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                className="group border-2 border-white/30 text-white px-10 py-5 rounded-xl font-bold text-xl hover:bg-white/10 backdrop-blur-sm transition-all duration-300 flex items-center justify-center"
              >
                <Clock className="mr-3 h-6 w-6" />
                Schedule Demo
              </motion.button>
            </div>
            
            <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-blue-200 text-lg">
              <div className="flex items-center">
                <CheckCircle2 className="h-5 w-5 mr-3 text-green-400" />
                14-day free trial
              </div>
              <div className="flex items-center">
                <CheckCircle2 className="h-5 w-5 mr-3 text-green-400" />
                No setup fees
              </div>
              <div className="flex items-center">
                <CheckCircle2 className="h-5 w-5 mr-3 text-green-400" />
                Cancel anytime
              </div>
            </div>
            
            {/* Bolt.new Badge - Footer */}
            <div className="mt-8 flex items-center justify-center">
              <a 
                href="https://bolt.new/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
              >
                <img 
                  src="/badges/logotext_poweredby_360w.png" 
                  alt="Powered by Bolt.new" 
                  className="h-6 dark:invert"
                />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;