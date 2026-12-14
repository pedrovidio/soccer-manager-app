import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Input } from './Input';

describe('<Input />', () => {
  it('shows and hides a password with the eye button', () => {
    const { getByDisplayValue, getByLabelText } = render(<Input secureTextEntry value="segredo123" onChangeText={() => {}} />);

    expect(getByDisplayValue('segredo123').props.secureTextEntry).toBe(true);
    fireEvent.press(getByLabelText('Mostrar senha'));
    expect(getByDisplayValue('segredo123').props.secureTextEntry).toBe(false);
    fireEvent.press(getByLabelText('Ocultar senha'));
    expect(getByDisplayValue('segredo123').props.secureTextEntry).toBe(true);
  });

  it('keeps plain fields without the eye button', () => {
    const { queryByLabelText } = render(<Input value="Lucas" onChangeText={() => {}} />);
    expect(queryByLabelText('Mostrar senha')).toBeNull();
  });
});
