import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ProfileSticker, ProfileStickerProps } from './ProfileSticker';

const base: ProfileStickerProps = {
  variant: 'album',
  name: 'Rafael Souza',
  overall: 78,
  stickerPhotoUrl: null,
  position: 'midfielder',
  status: 'Ativo',
  points: 412,
  goals: 23,
  onEdit: jest.fn(),
};

describe('<ProfileSticker />', () => {
  it('renders the album sticker for the normal profile', () => {
    const { getByTestId, getByText, queryByText } = render(<ProfileSticker {...base} />);

    expect(getByTestId('profile-sticker-album')).toBeTruthy();
    expect(getByText('Rafael Souza')).toBeTruthy();
    expect(getByText('412 pts')).toBeTruthy();
    expect(queryByText('07')).toBeNull();
    expect(getByText('Free')).toBeTruthy();
    expect(queryByText('Premium')).toBeNull();
  });

  it('renders the shine sticker for premium', () => {
    const { getByTestId, getByText, queryByText } = render(<ProfileSticker {...base} variant="shine" />);

    expect(getByTestId('profile-sticker-shine')).toBeTruthy();
    expect(getByText('Premium')).toBeTruthy();
    expect(getByText('412')).toBeTruthy();
    expect(queryByText('Ranking')).toBeNull();
    expect(getByText('Souza')).toBeTruthy();
    expect(queryByText('Free')).toBeNull();
  });

  it('shows the status alert on the shine sticker when the athlete owes money', () => {
    const { getByText } = render(<ProfileSticker {...base} variant="shine" status="Inadimplente" />);
    expect(getByText('Inadimplente')).toBeTruthy();
  });

  it('opens profile editing from the edit button', () => {
    const onEdit = jest.fn();
    const { getByLabelText } = render(<ProfileSticker {...base} onEdit={onEdit} />);
    fireEvent.press(getByLabelText('Editar perfil'));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});
