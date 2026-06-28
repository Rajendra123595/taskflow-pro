import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { editTaskSchema } from '../../../utils/validation';
import {
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  CATEGORY_OPTIONS,
  TASK_LIMITS,
} from '../../../constants/task';
import { getLocalDateString } from '../../../utils/taskHelpers';
import Input from '../../ui/Input';
import Textarea from '../../ui/Textarea';
import Select from '../../ui/Select';
import Button from '../../ui/Button';

const DetailsTab = ({ task, onSave, loading }) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editTaskSchema),
    defaultValues: {
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'pending',
      priority: task.priority || 'medium',
      category: task.category || 'General',
      dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-CA') : '',
    },
  });

  const description = watch('description', '');
  const title = watch('title', '');

  const onSubmit = (data) => {
    onSave({ ...data, dueDate: data.dueDate || null });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <Input
          label="Title"
          placeholder="Enter task title"
          maxLength={TASK_LIMITS.titleMax}
          error={errors.title?.message}
          {...register('title')}
        />
        <div className="flex justify-end mt-1">
          <span className="text-xs tabular-nums text-text-secondary">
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
        <Input label="Due Date" type="date" error={errors.dueDate?.message} {...register('dueDate')} />
        <Select
          label="Category"
          options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
          error={errors.category?.message}
          {...register('category')}
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" loading={loading}>
          Save Changes
        </Button>
      </div>
    </form>
  );
};

export default DetailsTab;
