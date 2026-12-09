import { buildInviteUrl, inviteMessage, whatsappShareUrl } from './inviteLinkUrl';

describe('inviteLinkUrl', () => {
  it('builds the invite link with the inviter reference', () => {
    expect(buildInviteUrl('https://nfsj.app', 'AB2CD3EF', 'admin-1')).toBe('https://nfsj.app/convite/AB2CD3EF?ref=admin-1');
    expect(buildInviteUrl('https://nfsj.app', 'AB2CD3EF')).toBe('https://nfsj.app/convite/AB2CD3EF');
  });

  it('writes the WhatsApp message with the group and the link', () => {
    const msg = inviteMessage('Pelada da Sexta', 'https://nfsj.app/convite/AB2CD3EF');
    expect(msg).toContain('*Pelada da Sexta*');
    expect(msg).toContain('https://nfsj.app/convite/AB2CD3EF');
  });

  it('encodes the message for wa.me', () => {
    const url = whatsappShareUrl('Oi & tchau\nlink: https://x.y/c?ref=1');
    expect(url.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(url.slice('https://wa.me/?text='.length))).toBe('Oi & tchau\nlink: https://x.y/c?ref=1');
  });
});
