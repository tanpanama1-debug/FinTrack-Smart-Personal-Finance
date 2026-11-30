import {
  Utensils,
  Car,
  GraduationCap,
  HeartPulse,
  ShoppingBag,
  Film,
  Briefcase,
  Coins,
} from 'lucide-react';
import { CategoryId } from '../types/finance';

interface CategoryIconProps {
  category: CategoryId;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (category) {
    case 'makanan':
      return <Utensils className={className} aria-hidden="true" />;
    case 'transportasi':
      return <Car className={className} aria-hidden="true" />;
    case 'pendidikan':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'kesehatan':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'belanja':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'hiburan':
      return <Film className={className} aria-hidden="true" />;
    case 'gaji':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'pendapatan_lainnya':
      return <Coins className={className} aria-hidden="true" />;
  }
}
