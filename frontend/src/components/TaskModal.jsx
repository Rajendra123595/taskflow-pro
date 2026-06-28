import { useEffect, useMemo, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { taskSchema, editTaskSchema } from '../utils/validation';
import {
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  CATEGORY_OPTIONS,
  TASK_LIMITS,
} from '../constants/task';
import { getLocalDateString } from '../utils/taskHelpers';
import { useTaskModalTab } from '../hooks/useTaskModalTab';
import { useTaskActions } from '../context/TaskContext';
import { useSettings } from '../context/SettingsContext';
import { useReducedMotion, motionTransition } from '../hooks/useReducedMotion';
import Modal from './ui/Modal';
import Input from './ui/Input';
import Textarea from './ui/Textarea';
import Select from './ui/Select';
import Button from './ui/Button';
import ModalTabs from './task-modal/ModalTabs';
import ShareMenu from './task-modal/ShareMenu';
import QRCodePanel from './task-modal/QRCodePanel';
import DetailsTab from './task-modal/tabs/DetailsTab';
import ChecklistTab from './task-modal/tabs/ChecklistTab';
import NotesTab from './task-modal/tabs/NotesTab';
import PomodoroTab from './task-modal/tabs/PomodoroTab';
import TimelineTab from './task-modal/tabs/TimelineTab';
import AttachmentsTab from './task-modal/tabs/AttachmentsTab';
import ActivityTab from './task-modal/tabs/ActivityTab';

const getDefaultValues = (task, settings) => ({
  title: task?.title || '',
  description: task?.description || '',
  status: task?.status || 'pending',
  priority: task?.priority || settings.defaultPriority || 'medium',
  category: task?.category || settings.defaultCategory || 'General',
  dueDate: task?.dueDate ? new Date(task.dueDate).toLocaleDateString('en-CA') : '',
});

const TaskModal = ({ isOpen, onClose, onSubmit, task = null, loading = false, saveRef }) => {
  const isEditing = Boolean(task);
  const { settings } = useSettings();
  const { activeTab, setActiveTab } = useTaskModalTab();
  const { updateTask, duplicateTask } = useTaskActions();
  const reducedMotion = useReducedMotion();
  const [localTask, setLocalTask] = useState(task);
  const [tabLoading, setTabLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const schema = useMemo(() => (isEditing ? editTaskSchema : taskSchema), [isEditing]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(task, settings),
  });

  const description = watch('description', '');
  const title = watch('title', '');

  useEffect(() => {
    if (isOpen) {
      setLocalTask(task);
      reset(getDefaultValues(task, settings));
      if (!isEditing) {
        const timer = setTimeout(() => setFocus('title'), 50);
        return () => clearTimeout(timer);
      }
    }
    return undefined;
  }, [isOpen, task, reset, setFocus, isEditing, settings]);

  const handleFormSubmit = useCallback(
    async (data) => {
      const payload = { ...data, dueDate: data.dueDate || null };
      await onSubmit(payload);
    },
    [onSubmit]
  );

  useEffect(() => {
    if (!saveRef) return undefined;
    saveRef.current = () => {
      if (!isEditing && isOpen) {
        handleSubmit(handleFormSubmit)();
      }
    };
    return () => {
      saveRef.current = null;
    };
  }, [saveRef, isEditing, isOpen, handleSubmit, handleFormSubmit]);

  const handleTabSave = useCallback(
    async (data, options = {}) => {
      if (!localTask?._id) return;
      setTabLoading(true);
      try {
        const updated = await updateTask(localTask._id, data, {
          celebrate: false,
          silent: options.silent !== false,
        });
        if (updated) setLocalTask(updated);
      } finally {
        setTabLoading(false);
      }
    },
    [localTask?._id, updateTask]
  );

  const handleDuplicate = async (id) => {
    await duplicateTask(id);
    onClose();
  };

  const today = getLocalDateString();

  const renderTabContent = () => {
    const current = localTask || task;
    switch (activeTab) {
      case 'details':
        return <DetailsTab task={current} onSave={(data) => handleTabSave(data, { silent: false })} loading={tabLoading} />;
      case 'checklist':
        return <ChecklistTab task={current} onSave={handleTabSave} />;
      case 'notes':
        return <NotesTab task={current} onSave={handleTabSave} />;
      case 'pomodoro':
        return <PomodoroTab task={current} onSave={handleTabSave} />;
      case 'timeline':
        return <TimelineTab task={current} />;
      case 'attachments':
        return <AttachmentsTab task={current} onSave={handleTabSave} />;
      case 'activity':
        return <ActivityTab task={current} />;
      default:
        return null;
    }
  };

  if (isEditing) {
    return (
      <>
        <Modal
          isOpen={isOpen}
          onClose={onClose}
          title={localTask?.title || 'Edit Task'}
          size="xl"
          preventClose={loading || tabLoading}
          headerExtra={
            <ShareMenu task={localTask || task} onDuplicate={handleDuplicate} />
          }
          bodyClassName="!px-0 !py-0"
        >
          <div className="px-6 pt-4 border-b border-border">
            <ModalTabs activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
          <div className="px-6 py-5 min-h-[360px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                id={`tabpanel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
                initial={reducedMotion ? false : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, x: -8 }}
                transition={motionTransition(reducedMotion, { duration: 0.2 })}
              >
                {renderTabContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </Modal>
        {showQR && localTask && (
          <QRCodePanel task={localTask} onClose={() => setShowQR(false)} />
        )}
      </>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Task"
      size="md"
      preventClose={loading}
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
        <div>
          <Input
            label="Title"
            placeholder="Enter task title"
            maxLength={TASK_LIMITS.titleMax}
            error={errors.title?.message}
            {...register('title')}
          />
          <div className="flex justify-end mt-1">
            <span
              className={`text-xs tabular-nums ${
                title.length > TASK_LIMITS.titleMax * 0.9 ? 'text-warning' : 'text-text-secondary'
              }`}
              aria-live="polite"
            >
              {title.length}/{TASK_LIMITS.titleMax}
            </span>
          </div>
        </div>

        <Textarea
          label="Description"
          placeholder="Add a description (optional)"
          rows={3}
          showCounter
          value={description}
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Status" options={STATUS_OPTIONS} error={errors.status?.message} {...register('status')} />
          <Select label="Priority" options={PRIORITY_OPTIONS} error={errors.priority?.message} {...register('priority')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Due Date" type="date" min={today} error={errors.dueDate?.message} {...register('dueDate')} />
          <Select
            label="Category"
            options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
            error={errors.category?.message}
            {...register('category')}
          />
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Save Task
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;
