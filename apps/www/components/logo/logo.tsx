'use client';

import { useNavigator } from '@hooks/use-navigator';
import classes from './logo.module.css';
import { Text, TextProps } from '@mantine/core';

export interface LogoProps
  extends TextProps,
    Omit<React.ComponentPropsWithoutRef<'span'>, keyof TextProps> {
  clickDisabled?: boolean;
}

export function Logo({ size = 'xl', clickDisabled, ...props }: LogoProps) {
  const navigator = useNavigator();

  return (
    <Text
      fw={900}
      size={size}
      variant="gradient"
      className={classes.logo}
      gradient={{ from: 'purple', to: 'blue', deg: 135 }}
      data-click-disabled={clickDisabled ? 'true' : 'false'}
      onClick={() => {
        if (clickDisabled) return;

        navigator.moveTo.public.landing();
      }}
      {...props}
    >
      <span className={classes.logoLeft}>My</span>
      <span>.</span>
      <span className={classes.logoRight}>Application</span>
    </Text>
  );
}
