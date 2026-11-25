import React from 'react';
import { VisualizerGuidedProps, VisualizerId } from '../types/curriculum';
import { EigenVisualizer } from './EigenVisualizer';
import { DiagonalizationVisualizer } from './DiagonalizationVisualizer';
import { MarkovVisualizer } from './MarkovVisualizer';
import { ArgandVisualizer } from './ArgandVisualizer';
import { PolarRootsVisualizer } from './PolarRootsVisualizer';
import { DotProductVisualizer } from './DotProductVisualizer';
import { ProjectionVisualizer } from './ProjectionVisualizer';
import { CrossProduct3DVisualizer } from './CrossProduct3DVisualizer';
import { AxiomTesterVisualizer } from './AxiomTesterVisualizer';
import { SubspaceSandboxVisualizer } from './SubspaceSandboxVisualizer';

interface RegistryProps extends VisualizerGuidedProps {
  visualizerId: VisualizerId;
}

export const VisualizerRegistry: React.FC<RegistryProps> = ({
  visualizerId,
  mode = 'sandbox',
  walkthroughStep = 0,
  unitAccent,
}) => {
  const props: VisualizerGuidedProps = { mode, walkthroughStep, unitAccent };
  switch (visualizerId) {
    case 'eigen':
      return <EigenVisualizer {...props} />;
    case 'diagonalization':
      return <DiagonalizationVisualizer {...props} />;
    case 'markov':
      return <MarkovVisualizer {...props} />;
    case 'argand':
      return <ArgandVisualizer {...props} />;
    case 'polar-roots':
      return <PolarRootsVisualizer {...props} />;
    case 'dot-product':
      return <DotProductVisualizer {...props} />;
    case 'projection':
      return <ProjectionVisualizer {...props} />;
    case 'cross-product-3d':
      return <CrossProduct3DVisualizer {...props} />;
    case 'axiom-tester':
      return <AxiomTesterVisualizer {...props} />;
    case 'subspace-sandbox':
      return <SubspaceSandboxVisualizer {...props} />;
    default:
      return null;
  }
};
