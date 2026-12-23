import {
  Exp1Apparatus,
  Exp2Apparatus,
  Exp3Apparatus,
  Exp4Apparatus,
} from './apparatus/BasicApparatus';
import {
  Exp5Apparatus,
  Exp6Apparatus,
  Exp7Apparatus,
  Exp8Apparatus,
} from './apparatus/AdvancedApparatus';

interface LabApparatusProps {
  experimentId: number;
  stepNumber: number;
}

export function LabApparatus({ experimentId, stepNumber }: LabApparatusProps) {
  switch (experimentId) {
    case 1:
      return <Exp1Apparatus stepNumber={stepNumber} />;
    case 2:
      return <Exp2Apparatus />;
    case 3:
      return <Exp3Apparatus />;
    case 4:
      return <Exp4Apparatus />;
    case 5:
      return <Exp5Apparatus />;
    case 6:
      return <Exp6Apparatus />;
    case 7:
      return <Exp7Apparatus />;
    case 8:
      return <Exp8Apparatus />;
    default:
      return null;
  }
}
