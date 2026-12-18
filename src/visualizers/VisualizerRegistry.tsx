import React, { Suspense, lazy } from 'react';
import { VisualizerGuidedProps, VisualizerId } from '../types/curriculum';
import { Scene3DFallback } from '../components/Scene3DFallback';

const LinearSystemsVisualizer = lazy(() =>
  import('./LinearSystemsVisualizer').then((m) => ({ default: m.LinearSystemsVisualizer }))
);
const MatrixArithmeticVisualizer = lazy(() =>
  import('./MatrixWorkbenchVisualizer').then((m) => ({ default: m.MatrixArithmeticVisualizer }))
);
const MatrixInverseVisualizer = lazy(() =>
  import('./MatrixWorkbenchVisualizer').then((m) => ({ default: m.MatrixInverseVisualizer }))
);
const ElementaryMatricesVisualizer = lazy(() =>
  import('./MatrixWorkbenchVisualizer').then((m) => ({ default: m.ElementaryMatricesVisualizer }))
);
const SpecialMatricesVisualizer = lazy(() =>
  import('./MatrixWorkbenchVisualizer').then((m) => ({ default: m.SpecialMatricesVisualizer }))
);
const CofactorExpansionVisualizer = lazy(() =>
  import('./MatrixWorkbenchVisualizer').then((m) => ({ default: m.CofactorExpansionVisualizer }))
);
const EigenVisualizer = lazy(() =>
  import('./EigenVisualizer').then((m) => ({ default: m.EigenVisualizer }))
);
const DiagonalizationVisualizer = lazy(() =>
  import('./DiagonalizationVisualizer').then((m) => ({ default: m.DiagonalizationVisualizer }))
);
const MarkovVisualizer = lazy(() =>
  import('./MarkovVisualizer').then((m) => ({ default: m.MarkovVisualizer }))
);
const ArgandVisualizer = lazy(() =>
  import('./ArgandVisualizer').then((m) => ({ default: m.ArgandVisualizer }))
);
const PolarRootsVisualizer = lazy(() =>
  import('./PolarRootsVisualizer').then((m) => ({ default: m.PolarRootsVisualizer }))
);
const DotProductVisualizer = lazy(() =>
  import('./DotProductVisualizer').then((m) => ({ default: m.DotProductVisualizer }))
);
const ProjectionVisualizer = lazy(() =>
  import('./ProjectionVisualizer').then((m) => ({ default: m.ProjectionVisualizer }))
);
const AxiomTesterVisualizer = lazy(() =>
  import('./AxiomTesterVisualizer').then((m) => ({ default: m.AxiomTesterVisualizer }))
);
const RowReductionVisualizer = lazy(() =>
  import('./RowReductionVisualizer').then((m) => ({ default: m.RowReductionVisualizer }))
);
const DeterminantScalingVisualizer = lazy(() =>
  import('./DeterminantScalingVisualizer').then((m) => ({ default: m.DeterminantScalingVisualizer }))
);
const BasisCoordinatesVisualizer = lazy(() =>
  import('./BasisCoordinatesVisualizer').then((m) => ({ default: m.BasisCoordinatesVisualizer }))
);
const GramSchmidtVisualizer = lazy(() =>
  import('./GramSchmidtVisualizer').then((m) => ({ default: m.GramSchmidtVisualizer }))
);
const FundamentalSpacesVisualizer = lazy(() =>
  import('./FundamentalSpacesVisualizer').then((m) => ({ default: m.FundamentalSpacesVisualizer }))
);
const HillCipherVisualizer = lazy(() =>
  import('./HillCipherVisualizer').then((m) => ({ default: m.HillCipherVisualizer }))
);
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

const VisualizerFallback: React.FC<{ height?: number }> = ({ height = 320 }) => (
  <div
    className="flex w-full items-center justify-center text-xs"
    style={{
      height,
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-muted)',
    }}
  >
    Loading interactive visual...
  </div>
);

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
  const is3D =
    visualizerId === 'cross-product-3d' ||
    visualizerId === 'subspace-sandbox' ||
    visualizerId === 'span-independence-3d';

  const fallback = is3D ? (
    <Scene3DFallback height={mode === 'sandbox' ? 460 : 440} />
  ) : (
    <VisualizerFallback height={mode === 'hook' ? 320 : 380} />
  );

  let content: React.ReactNode = null;
  switch (visualizerId) {
    case 'linear-systems':
      content = <LinearSystemsVisualizer {...props} />;
      break;
    case 'matrix-arithmetic':
      content = <MatrixArithmeticVisualizer {...props} />;
      break;
    case 'matrix-inverses':
      content = <MatrixInverseVisualizer {...props} />;
      break;
    case 'elementary-matrices':
      content = <ElementaryMatricesVisualizer {...props} />;
      break;
    case 'special-matrices':
      content = <SpecialMatricesVisualizer {...props} />;
      break;
    case 'cofactor-expansion':
      content = <CofactorExpansionVisualizer {...props} />;
      break;
    case 'eigen':
      content = <EigenVisualizer {...props} />;
      break;
    case 'diagonalization':
      content = <DiagonalizationVisualizer {...props} />;
      break;
    case 'markov':
      content = <MarkovVisualizer {...props} />;
      break;
    case 'argand':
      content = <ArgandVisualizer {...props} />;
      break;
    case 'polar-roots':
      content = <PolarRootsVisualizer {...props} />;
      break;
    case 'dot-product':
      content = <DotProductVisualizer {...props} />;
      break;
    case 'projection':
      content = <ProjectionVisualizer {...props} />;
      break;
    case 'cross-product-3d':
      content = <CrossProduct3DVisualizer {...props} />;
      break;
    case 'axiom-tester':
      content = <AxiomTesterVisualizer {...props} />;
      break;
    case 'subspace-sandbox':
      content = <SubspaceSandboxVisualizer {...props} />;
      break;
    case 'row-reduction':
      content = <RowReductionVisualizer {...props} />;
      break;
    case 'determinant-scaling':
      content = <DeterminantScalingVisualizer {...props} />;
      break;
    case 'span-independence-3d':
      content = <SpanIndependence3DVisualizer {...props} />;
      break;
    case 'basis-coordinates':
      content = <BasisCoordinatesVisualizer {...props} />;
      break;
    case 'gram-schmidt':
      content = <GramSchmidtVisualizer {...props} />;
      break;
    case 'fundamental-spaces':
      content = <FundamentalSpacesVisualizer {...props} />;
      break;
    case 'hill-cipher':
      content = <HillCipherVisualizer {...props} />;
      break;
    default:
      return null;
  }

  return <Suspense fallback={fallback}>{content}</Suspense>;
};
