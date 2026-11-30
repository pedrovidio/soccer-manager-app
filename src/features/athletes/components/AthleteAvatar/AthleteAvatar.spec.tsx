import React from 'react';
import { render } from '@testing-library/react-native';
import { AthleteAvatar } from './AthleteAvatar';

describe('<AthleteAvatar />', () => {
  it('shows the gallery photo in the normal format', () => {
    const { getByLabelText, queryByText } = render(
      <AthleteAvatar size="md" name="Rafael" photoUrl="https://cdn.test/rafael.jpg" overall={78} />,
    );

    expect(getByLabelText('Foto de Rafael').props.source).toEqual({ uri: 'https://cdn.test/rafael.jpg' });
    expect(queryByText('78')).toBeNull();
  });

  it('shows the cutout as a mini sticker with the OVR', () => {
    const { getByLabelText, getByText } = render(
      <AthleteAvatar size="md" name="Rafael" photoUrl="https://cdn.test/rafael.jpg" stickerPhotoUrl="https://cdn.test/cutout.png" overall={78} />,
    );

    expect(getByLabelText('Foto de Rafael').props.source).toEqual({ uri: 'https://cdn.test/cutout.png' });
    expect(getByText('78')).toBeTruthy();
  });

  it('shows the silhouette sticker when there is no photo', () => {
    const { getByLabelText } = render(<AthleteAvatar size="sm" name="Bruno" />);
    expect(getByLabelText('Foto de Bruno')).toBeTruthy();
  });
});
