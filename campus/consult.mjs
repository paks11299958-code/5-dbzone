// Existing public DBZone consultation, loaded only after the visitor asks to open it.
export const CONSULT_URL = 'https://bot.dbzone.kr/lead-generation-7o4fpsk';
export const AVATAR_URL = 'https://www.dbzone.kr/avatar.html';

export function setupConsultation(onOpen) {
  const dialog = document.querySelector('#consultDialog');
  const start = document.querySelector('#startConsult');
  const chatHost = document.querySelector('#consultChat');
  const avatarHost = document.querySelector('#consultAvatar');
  const status = document.querySelector('#consultStatus');
  let opener, chat, avatar, timer, previousOverflow;
  const wide = matchMedia('(min-width:801px)');
  function syncAvatar() {
    if (dialog.open && wide.matches && !avatar) {
      avatar = createFrame(AVATAR_URL, '디비존 상담 안내 캐릭터');
      avatarHost.append(avatar);
    } else if (!wide.matches && avatar) {
      avatar.remove();
      avatar = null;
    }
  }
  wide.addEventListener('change', syncAvatar);

  function createFrame(src, title) {
    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = title;
    frame.referrerPolicy = 'no-referrer';
    return frame;
  }

  start.addEventListener('click', () => {
    if (dialog.open) return;
    opener = document.activeElement;
    previousOverflow = document.body.style.overflow;
    onOpen();
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    if (!chat) {
      status.textContent = '기존 디비존 상담창을 불러오고 있어요.';
      chat = createFrame(CONSULT_URL, '디비존 인공지능 상담');
      // Cross-origin iframe load cannot prove the chat service is usable.
      // Keep the official new-window fallback visible even after load.
      chat.addEventListener('load', () => {
        clearTimeout(timer);
        status.textContent = '상담창이 비어 있거나 연결되지 않으면 새 창에서 열어주세요.';
      });
      chatHost.append(chat);
      timer = setTimeout(() => {
        status.textContent = '연결이 지연되고 있어요. 새 창에서 기존 상담을 열 수 있습니다.';
      }, 12000);
    }
    syncAvatar();
    document.querySelector('#closeConsult').focus();
  });

  document.querySelector('#closeConsult').addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow || '';
    avatar?.remove();
    avatar = null;
    if (opener?.isConnected) opener.focus();
  });
  document.querySelector('#consultExternal').href = CONSULT_URL;
}
