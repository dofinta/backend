import { useEffect, useRef, useState } from 'react';
import Button from './Button';
import Modal from './Modal';
import { useToast } from '../../hooks/useToast';

const inputClass =
  'w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-accent/60 focus:ring-1 focus:ring-accent/30';

function initialValues(fields, record) {
  return fields.reduce((values, field) => {
    const sourceValue = record?.[field.key];
    let value = sourceValue ?? field.defaultValue ?? (field.type === 'number' ? 0 : '');
    if (field.type === 'list' && Array.isArray(value)) value = value.join(', ');
    values[field.key] = value;
    return values;
  }, {});
}

function toPayload(fields, values) {
  return fields.reduce((payload, field) => {
    let value = values[field.key];
    if (field.type === 'number') value = value === '' || value === null ? null : Number(value);
    if (field.type === 'list') value = String(value ?? '').split(',').map((item) => item.trim()).filter(Boolean);
    payload[field.key] = value;
    return payload;
  }, {});
}

export default function CreateRecordModal({ trigger, title, subtitle, fields = [], onCreate, initialRecord = null, submitLabel = 'Create', wide = false, controlledOpen = null, onCloseControlled }) {
  const { toast } = useToast();
  const [openState, setOpen] = useState(false);
  const open = controlledOpen ?? openState;
  const [values, setValues] = useState(() => initialValues(fields, initialRecord));
  const [saving, setSaving] = useState(false);
  const wasOpen = useRef(open);

  useEffect(() => {
    if (open && !wasOpen.current) setValues(initialValues(fields, initialRecord));
    wasOpen.current = open;
  }, [open, fields, initialRecord]);

  const close = () => {
    if (controlledOpen !== null) onCloseControlled?.();
    else setOpen(false);
    setValues(initialValues(fields, initialRecord));
  };

  const submit = async () => {
    const missing = fields.filter((field) => field.required !== false && !String(values[field.key] ?? '').trim());
    if (missing.length) {
      toast('Complete all required fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      await onCreate?.(toPayload(fields, values));
      close();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {controlledOpen === null && (
        <span onClick={() => { setValues(initialValues(fields, initialRecord)); setOpen(true); }} className="inline-flex">
          {trigger}
        </span>
      )}
      <Modal
        open={open}
        onClose={close}
        title={title}
        subtitle={subtitle}
        wide={wide}
        footer={
          <>
            <Button onClick={close} disabled={saving}>Cancel</Button>
            <Button variant="primary" onClick={() => void submit()} disabled={saving}>{submitLabel}</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <label key={field.key} className={field.type === 'textarea' || field.wide ? 'sm:col-span-2' : ''}>
              <span className="mb-1 block text-xs font-medium text-ink-muted">
                {field.label}{field.required !== false ? ' *' : ''}
              </span>
              {field.type === 'select' ? (
                <select
                  className={inputClass}
                  value={values[field.key] ?? ''}
                  onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  disabled={saving}
                >
                  <option value="">Select {field.label.toLowerCase()}</option>
                  {(field.options ?? []).map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  className={`${inputClass} min-h-24 resize-y`}
                  value={values[field.key] ?? ''}
                  placeholder={field.placeholder}
                  onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  disabled={saving}
                />
              ) : (
                <input
                  className={inputClass}
                  type={field.type ?? 'text'}
                  value={values[field.key] ?? ''}
                  min={field.min}
                  step={field.step}
                  placeholder={field.placeholder}
                  onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  disabled={saving}
                />
              )}
            </label>
          ))}
        </div>
      </Modal>
    </>
  );
}
