import { webAlert } from './installWebAlert';

describe('webAlert', () => {
  const confirm = jest.fn();
  const alert = jest.fn();

  beforeEach(() => {
    confirm.mockReset();
    alert.mockReset();
    (global as any).window = { confirm, alert };
  });

  it('confirms and runs the action (ex.: Sair)', () => {
    const onCancel = jest.fn();
    const onLogout = jest.fn();
    confirm.mockReturnValue(true);

    webAlert('Sair', 'Deseja encerrar sua sessao?', [
      { text: 'Cancelar', style: 'cancel', onPress: onCancel },
      { text: 'Sair', style: 'destructive', onPress: onLogout },
    ]);

    expect(confirm).toHaveBeenCalledWith('Sair\n\nDeseja encerrar sua sessao?');
    expect(onLogout).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('runs the cancel button when the user cancels', () => {
    const onCancel = jest.fn();
    const onLogout = jest.fn();
    confirm.mockReturnValue(false);

    webAlert('Sair', undefined, [
      { text: 'Cancelar', style: 'cancel', onPress: onCancel },
      { text: 'Sair', onPress: onLogout },
    ]);

    expect(onLogout).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows a simple message when there is no choice', () => {
    const onOk = jest.fn();
    webAlert('Erro', 'Falhou', [{ text: 'OK', onPress: onOk }]);
    expect(alert).toHaveBeenCalledWith('Erro\n\nFalhou');
    expect(onOk).toHaveBeenCalledTimes(1);
  });
});
