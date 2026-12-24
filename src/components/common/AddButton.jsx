import { Plus } from 'lucide-react';
import Button from './Button';

export default function AddButton({ onClick, label = 'Add', icon: Icon = Plus }) {
  return (
    <Button variant="primary" icon={Icon} onClick={onClick}>
      {label}
    </Button>
  );
}
