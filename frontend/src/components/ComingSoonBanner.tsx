import { IconInfo } from "../components/Icons";

interface ComingSoonBannerProps {
  feature: string;
  phase: string;
}

export function ComingSoonBanner({ feature, phase }: ComingSoonBannerProps) {
  return (
    <div className="coming-soon-banner" role="status">
      <IconInfo size={16} />
      <span>
        <strong>{feature}</strong> will be implemented in {phase}.
        This section is a placeholder for the current foundation phase.
      </span>
    </div>
  );
}
