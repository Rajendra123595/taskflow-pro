import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button';
import { useReducedMotion, motionVariants, motionTransition } from '../hooks/useReducedMotion';

const NotFound = () => {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const variants = motionVariants(reducedMotion);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <motion.div
        initial={variants.fadeInUp.initial}
        animate={variants.fadeInUp.animate}
        transition={motionTransition(reducedMotion, { duration: 0.3 })}
        className="text-center max-w-md w-full"
      >
        <p className="text-7xl sm:text-8xl font-bold text-primary/15 tabular-nums" aria-hidden="true">
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold text-text">Page not found</h1>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          <Button icon={Home} onClick={() => navigate('/')}>
            Go to Dashboard
          </Button>
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
