import { useParams, Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowLeft, Github, ExternalLink } from "lucide-react";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { useRef } from "react";
import { useLanguage } from "@/src/context/LanguageContext";

export default function ProjectDetail() {
  const { t, language } = useLanguage();
  const { id } = useParams();
  const project = t.portfolio.find((p: any) => String(p.id) === id);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (project) {
      gsap.from(".project-content > *", {
        opacity: 0,
        y: 20,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out"
      });
    }
  }, { scope: containerRef });

  if (!project) {
    return (
      <div className="pt-40 text-center min-h-screen font-heading">
        <h1 className="text-4xl font-bold italic">{language === 'en' ? 'Project Not Found' : 'Projet Non Trouvé'}</h1>
        <Button asChild className="mt-8 rounded-full font-black">
          <Link to="/work">{language === 'en' ? 'Back to Work' : 'Retour aux Projets'}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="pt-32 pb-32 min-h-screen">
      <div className="project-content max-w-4xl mx-auto px-6">
        <Button variant="ghost" asChild className="mb-12 hover:gap-3 transition-all -ml-4 font-bold">
          <Link to="/work">
            <ArrowLeft size={18} className="mr-2" /> {language === 'en' ? 'Back to Work' : 'Retour aux Projets'}
          </Link>
        </Button>

        <div className="flex items-center gap-4 mb-8">
          <Badge className="bg-primary text-primary-foreground font-mono uppercase text-[10px] tracking-widest px-3">
            {project.category}
          </Badge>
          <div className="h-px flex-grow bg-border" />
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[0.95] mb-12 italic">
          {project.title}
        </h1>

        <div className="relative aspect-[21/9] overflow-hidden rounded-3xl border border-border shadow-2xl mb-12">
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 mb-12">
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="rounded-full font-bold gap-2">
                <Github size={18} /> {language === 'en' ? 'View Source' : 'Voir le Code'}
              </Button>
            </a>
          )}
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer">
              <Button className="rounded-full font-bold gap-2">
                <ExternalLink size={18} /> {language === 'en' ? 'Live Demo' : 'Démo en Direct'}
              </Button>
            </a>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-12">
          {project.tech.map((tech: string) => (
            <span key={tech} className="font-mono text-xs text-muted-foreground px-3 py-1.5 rounded bg-secondary/50 border border-border/50">
              {tech}
            </span>
          ))}
        </div>

        <div className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap space-y-8 max-w-3xl">
          {project.description}
        </div>

        <div className="mt-32 pt-16 border-t border-border flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h4 className="font-bold mb-2">
              {language === 'en' ? 'Interested in this project?' : 'Intéressé par ce projet ?'}
            </h4>
            <p className="text-muted-foreground">
              {language === 'en'
                ? 'Let\'s build something amazing together.'
                : 'Construisons ensemble quelque chose d\'extraordinaire.'}
            </p>
          </div>
          <Button asChild className="rounded-full px-8 font-black">
            <Link to="/contact">{t.nav.cta}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
