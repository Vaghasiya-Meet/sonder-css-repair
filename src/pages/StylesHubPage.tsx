import React, { useEffect } from 'react';
import { StylesHoverList } from '../components/shared/StylesHoverList';

export const StylesHubPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Tattoo Styles — Sonder Tattoo London';
  }, []);

  return <StylesHoverList mode="hub" />;
};
