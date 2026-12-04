import logoSymbolUrl from '../../assets/spjain-logo-full.png';
import wordmarkFillUrl from '../../assets/spjain-wordmark-fill.svg';

export type InstitutionLogoVariant = 'default' | 'header' | 'compact';

interface InstitutionLogoProps {
  variant?: InstitutionLogoVariant;
  decorative?: boolean;
}

const VARIANT_CLASSES: Record<InstitutionLogoVariant, string> = {
  default: 'institution-logo',
  header: 'institution-logo institution-logo-header',
  compact: 'institution-logo institution-logo-sm',
};

/** Renders the SP Jain emblem and masked wordmark using Vite-bundled assets. */
export function InstitutionLogo({
  variant = 'default',
  decorative = false,
}: InstitutionLogoProps) {
  return (
    <div
      className={VARIANT_CLASSES[variant]}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'SP Jain School of Global Management'}
      aria-hidden={decorative ? true : undefined}
    >
      <div className="institution-logo-symbol">
        <img src={logoSymbolUrl} alt="" />
      </div>
      <div className="institution-logo-wordmark">
        <img src={wordmarkFillUrl} alt="" width="121" height="61" />
      </div>
    </div>
  );
}
