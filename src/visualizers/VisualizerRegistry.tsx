import React, { Suspense, lazy } from 'react';
import { VisualizerGuidedProps, VisualizerId } from '../types/curriculum';
import { Scene3DFallback } from '../components/Scene3DFallback';
import { LinearSystemsVisualizer } from './LinearSystemsVisualizer';
import {
  CofactorExpansionVisualizer,
  ElementaryMatricesVisualizer,
  MatrixArithmeticVisualizer,
  MatrixInverseVisualizer,
  SpecialMatricesVisualizer,
} from './MatrixWorkbenchVisualizer';
import { EigenVisualizer } from './EigenVisualizer';
import { DiagonalizationVisualizer } from './DiagonalizationVisualizer';
import { MarkovVisualizer } from './MarkovVisualizer';
import { ArgandVisualizer } from './ArgandVisualizer';
import { PolarRootsVisualizer } from './PolarRootsVisualizer';
import { DotProductVisualizer } from './DotProductVisualizer';
import { ProjectionVisualizer } from './ProjectionVisualizer';
import { AxiomTesterVisualizer } from './AxiomTesterVisualizer';
import { RowReductionVisualizer } from './RowReductionVisualizer';
import { DeterminantScalingVisualizer } from './DeterminantScalingVisualizer';
import { BasisCoordinatesVisualizer } from './BasisCoordinatesVisualizer';
import { GramSchmidtVisualizer } from './GramSchmidtVisualizer';
import { FundamentalSpacesVisualizer } from './FundamentalSpacesVisualizer';
import { HillCipherVisualizer } from './HillCipherVisualizer';

const CrossProduct3DVisualizer = lazy(() =>
  import('./CrossProduct3DVisualizer').then((m) => ({ default: m.CrossProduct3DVisualizer }))
);
const SubspaceSandboxVisualizer = lazy(() =>
  import('./SubspaceSandboxVisualizer').then((m) => ({ default: m.SubspaceSandboxVisualizer }))
);
const SpanIndependence3DVisualizer = lazy(() =>
  import('./SpanIndependence3DVisualizer').then((m) => ({
    default: m.SpanIndependence3DVisualizer,
  }))
);

const THEMED_VISUALIZERS = new Set<VisualizerId>([
  'linear-systems',
  'row-reduction',
  'matrix-arithmetic',
  'matrix-inverses',
  'elementary-matrices',
  'special-matrices',
  'cofactor-expansion',
  'determinant-scaling',
  'dot-product',
  'projection',
  'cross-product-3d',
  'axiom-tester',
  'subspace-sandbox',
  'span-independence-3d',
  'basis-coordinates',
  'fundamental-spaces',
  'gram-schmidt',
  'eigen',
  'diagonalization',
  'markov',
  'argand',
  'polar-roots',
  'hill-cipher',
]);

export function isThemedVisualizer(visualizerId: VisualizerId): boolean {
  return THEMED_VISUALIZERS.has(visualizerId);
}

interface RegistryProps extends VisualizerGuidedProps {
  visualizerId: VisualizerId;
}

export const VisualizerRegistry: React.FC<RegistryProps> = ({
  visualizerId,
  mode = 'sandbox',
  walkthroughStep = 0,
  unitAccent,
  lectureId,
}) => {
  const props: VisualizerGuidedProps = { mode, walkthroughStep, unitAccent, lectureId };
  switch (visualizerId) {
    case 'linear-systems':
      return <LinearSystemsVisualizer {...props} />;
    case 'matrix-arithmetic':
      return <MatrixArithmeticVisualizer {...props} />;
    case 'matrix-inverses':
      return <MatrixInverseVisualizer {...props} />;
    case 'elementary-matrices':
      return <ElementaryMatricesVisualizer {...props} />;
    case 'special-matrices':
      return <SpecialMatricesVisualizer {...props} />;
    case 'cofactor-expansion':
      return <CofactorExpansionVisualizer {...props} />;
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
      return (
        <Suspense fallback={<Scene3DFallback height={mode === 'sandbox' ? 480 : 440} />}>
          <CrossProduct3DVisualizer {...props} />
        </Suspense>
      );
    case 'axiom-tester':
      return <AxiomTesterVisualizer {...props} />;
    case 'subspace-sandbox':
      return (
        <Suspense fallback={<Scene3DFallback height={440} />}>
          <SubspaceSandboxVisualizer {...props} />
        </Suspense>
      );
    case 'row-reduction':
      return <RowReductionVisualizer {...props} />;
    case 'determinant-scaling':
      return <DeterminantScalingVisualizer {...props} />;
    case 'span-independence-3d':
      return (
        <Suspense fallback={<Scene3DFallback height={460} />}>
          <SpanIndependence3DVisualizer {...props} />
        </Suspense>
      );
    case 'basis-coordinates':
      return <BasisCoordinatesVisualizer {...props} />;
    case 'gram-schmidt':
      return <GramSchmidtVisualizer {...props} />;
    case 'fundamental-spaces':
      return <FundamentalSpacesVisualizer {...props} />;
    case 'hill-cipher':
      return <HillCipherVisualizer {...props} />;
    default:
      return null;
  }
};
