import spjainEmblemUrl from '../../assets/spjain-emblem.png';
import spjainLogoUrl from '../../assets/spjain-logo.png';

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

/** Renders the official SP Jain School of Global Management logo extracted from institutional brand assets. */
export function InstitutionLogo({
  variant = 'default',
  decorative = false,
}: InstitutionLogoProps) {
  const showMobileEmblem = variant === 'header';

  return (
    <div
      className={VARIANT_CLASSES[variant]}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'SP Jain School of Global Management'}
      aria-hidden={decorative ? true : undefined}
    >
      <img
        src={spjainLogoUrl}
        alt=""
        className={showMobileEmblem ? 'institution-logo-full institution-logo-desktop' : 'institution-logo-full'}
      />
      {showMobileEmblem && (
        <img
          src={spjainEmblemUrl}
          alt=""
          className="institution-logo-emblem"
        />
      )}
    </div>
  );
}
