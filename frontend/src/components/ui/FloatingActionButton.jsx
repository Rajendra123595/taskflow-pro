import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const FloatingActionButton = ({ onClick, label = 'Add task' }) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    aria-label={label}
    className="fixed bottom-20 lg:bottom-8 right-4 lg:right-8 z-30 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-indigo-500 text-white shadow-lg shadow-primary/30 flex items-center justify-center hover:shadow-xl transition-shadow"
  >
    <Plus size={24} strokeWidth={2.5} />
  </motion.button>
);

export default FloatingActionButton;
