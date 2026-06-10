document.addEventListener('DOMContentLoaded', () => {
  const DISCORD_ID = '934506408869769216';
  const DEFAULT_USERNAME = 'shanks';
  const DEFAULT_DISPLAY_NAME = 'Shanks';

  // Elements
  const mainCard = document.getElementById('main-profile-card');
  const avatarImg = document.getElementById('discord-avatar');
  const avatarSkeleton = document.getElementById('avatar-skeleton');
  const avatarRing = document.getElementById('avatar-ring');
  const statusDot = document.getElementById('status-dot');
  const displayNameEl = document.getElementById('display-name');
  const usernameEl = document.getElementById('username');
  const activityEl = document.getElementById('discord-activity');
  const copyDiscordBtn = document.getElementById('copy-discord');
  const copyArrowIcon = document.getElementById('copy-arrow-icon');
  const discordSubtitle = document.getElementById('discord-subtitle');
  const badgeDot = document.getElementById('badge-dot');
  const badgeText = document.getElementById('badge-text');

  // Status mapping to French text
  const statusTexts = {
    online: 'En ligne',
    idle: 'Inactif',
    dnd: 'Ne pas déranger',
    offline: 'Hors-ligne'
  };

  // 1. Fetch Discord Data via Lanyard API
  async function fetchDiscordStatus() {
    try {
      const response = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
      
      if (!response.ok) {
        throw new Error(`Lanyard API returned status ${response.status}`);
      }
      
      const json = await response.json();
      
      if (json.success && json.data) {
        updateDiscordUI(json.data);
      } else {
        throw new Error('Lanyard API success flag is false');
      }
    } catch (error) {
      console.warn('Lanyard API error, loading local fallbacks:', error);
      loadFallbackProfile();
    }
  }

  // 2. Update UI with Live Lanyard Data
  function updateDiscordUI(data) {
    const user = data.discord_user;
    
    // Hide skeletons
    avatarSkeleton.classList.add('hidden');
    avatarImg.classList.remove('hidden');

    // Set Avatar (check if animated gif or static)
    const isAnimated = user.avatar && user.avatar.startsWith('a_');
    const avatarFormat = isAnimated ? 'gif' : 'webp';
    if (user.avatar) {
      avatarImg.src = `https://cdn.discordapp.com/avatars/${DISCORD_ID}/${user.avatar}.${avatarFormat}?size=256`;
    } else {
      // Default Discord avatar calculation
      const defaultIndex = Number(BigInt(DISCORD_ID) >> 22n) % 6;
      avatarImg.src = `https://cdn.discordapp.com/embed/avatars/${defaultIndex}.png`;
    }

    // Set Names
    displayNameEl.textContent = user.global_name || user.username;
    usernameEl.textContent = `@${user.username}`;
    
    // Update Discord Button Subtitle with username
    discordSubtitle.textContent = user.username;

    // Set Status Dot & Color
    const status = data.discord_status || 'offline';
    statusDot.className = `status-dot ${status}`;
    statusDot.title = statusTexts[status] || 'Hors-ligne';

    // Update Explicit Status Badge
    if (badgeDot && badgeText) {
      badgeDot.className = `status-badge-dot ${status}`;
      badgeText.textContent = statusTexts[status] || 'Hors-ligne';
    }

    // Activity Display
    let activityText = '';
    
    // Check Spotify first (very premium feel)
    if (data.listening_to_spotify && data.spotify) {
      const spotify = data.spotify;
      activityText = `🎵 Écoute : ${spotify.song} - ${spotify.artist}`;
    } 
    // Check custom status
    else if (data.activities && data.activities.length > 0) {
      // Find custom status activity (type 4)
      const customStatus = data.activities.find(a => a.type === 4);
      // Find game activity (type 0)
      const gameStatus = data.activities.find(a => a.type === 0);
      
      if (customStatus && customStatus.state) {
        const emoji = customStatus.emoji ? `${customStatus.emoji.name} ` : '';
        activityText = `${emoji}${customStatus.state}`;
      } else if (gameStatus) {
        activityText = `🎮 Joue à : ${gameStatus.name}`;
      }
    }

    // Default status text if no activity
    if (!activityText) {
      activityText = statusTexts[status] || 'Hors-ligne';
    }

    activityEl.textContent = activityText;
  }

  // 3. Fallback Profile Loader (Local Images or CSS Generatives)
  function loadFallbackProfile() {
    // Try to load local avatar image formats
    const fallbackImageSources = [
      'assets/avatar.png',
      'assets/avatar.jpg',
      'assets/avatar.webp',
      'assets/avatar.gif'
    ];
    
    let imgIndex = 0;
    
    function tryLoadImage() {
      if (imgIndex >= fallbackImageSources.length) {
        // All image paths failed, create a styled initial letter avatar
        createLetterAvatar();
        return;
      }
      
      const tempImg = new Image();
      tempImg.onload = () => {
        avatarSkeleton.classList.add('hidden');
        avatarImg.src = fallbackImageSources[imgIndex];
        avatarImg.classList.remove('hidden');
      };
      tempImg.onerror = () => {
        imgIndex++;
        tryLoadImage();
      };
      tempImg.src = fallbackImageSources[imgIndex];
    }
    
    tryLoadImage();

    // Fill Fallback Text
    displayNameEl.textContent = DEFAULT_DISPLAY_NAME;
    usernameEl.textContent = `@${DEFAULT_USERNAME}`;
    activityEl.textContent = 'Discord';
    discordSubtitle.textContent = 'Copier l\'identifiant';
    
    // Default offline dot
    statusDot.className = 'status-dot offline';
    statusDot.title = 'Hors-ligne (Lanyard Inactif)';

    // Default offline badge
    if (badgeDot && badgeText) {
      badgeDot.className = 'status-badge-dot offline';
      badgeText.textContent = 'Hors-ligne';
    }
  }

  // Create highly aesthetic Initial Letter Avatar if no profile image is found
  function createLetterAvatar() {
    avatarSkeleton.classList.add('hidden');
    
    // Create an inline styled container for the letter S
    const letterAvatar = document.createElement('div');
    letterAvatar.style.width = '100%';
    letterAvatar.style.height = '100%';
    letterAvatar.style.borderRadius = '50%';
    letterAvatar.style.background = 'linear-gradient(135deg, #decbb7 0%, #cbbaa6 100%)';
    letterAvatar.style.border = '3px solid rgba(12, 11, 10, 0.8)';
    letterAvatar.style.display = 'flex';
    letterAvatar.style.justifyContent = 'center';
    letterAvatar.style.alignItems = 'center';
    letterAvatar.style.fontSize = '44px';
    letterAvatar.style.fontWeight = '700';
    letterAvatar.style.color = '#3a332a';
    letterAvatar.style.fontFamily = 'var(--font-primary)';
    letterAvatar.style.textShadow = '0 1px 2px rgba(255, 255, 255, 0.3)';
    letterAvatar.textContent = DEFAULT_DISPLAY_NAME.charAt(0);
    
    avatarSkeleton.parentNode.appendChild(letterAvatar);
  }

  // 4. Copy Discord ID to Clipboard & Success Feedback
  if (copyDiscordBtn) {
    copyDiscordBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(DISCORD_ID);
        
        // Show success animation state
        const copyIcon = copyArrowIcon.querySelector('.copy-icon');
        const checkIcon = copyArrowIcon.querySelector('.check-icon');
        
        copyIcon.classList.add('hidden');
        checkIcon.classList.remove('hidden');
        
        const oldSubtitle = discordSubtitle.textContent;
        discordSubtitle.textContent = 'Identifiant copié !';
        discordSubtitle.style.color = 'var(--status-online)';
        
        // Return to normal state after 2 seconds
        setTimeout(() => {
          copyIcon.classList.remove('hidden');
          checkIcon.classList.add('hidden');
          discordSubtitle.textContent = oldSubtitle;
          discordSubtitle.style.color = '';
        }, 2000);
        
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    });
  }

  // 5. Parallax 3D Liquid Glass Card Effect
  if (mainCard) {
    const maxTilt = 6; // Max rotation degrees
    
    mainCard.addEventListener('mousemove', (e) => {
      const cardRect = mainCard.getBoundingClientRect();
      const cardWidth = cardRect.width;
      const cardHeight = cardRect.height;
      
      // Cursor coordinates relative to the card center
      const cursorX = e.clientX - cardRect.left - cardWidth / 2;
      const cursorY = e.clientY - cardRect.top - cardHeight / 2;
      
      // Calculate rotation (inverting Y to tilt correctly)
      const tiltX = -(cursorY / (cardHeight / 2)) * maxTilt;
      const tiltY = (cursorX / (cardWidth / 2)) * maxTilt;
      
      // Apply 3D Transform
      mainCard.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      
      // Subtle color glow shift on border based on cursor
      mainCard.style.borderColor = `rgba(222, 203, 183, ${0.25 + Math.abs(cursorX/cardWidth) * 0.25})`;
      mainCard.style.boxShadow = `
        ${-tiltY * 2}px ${tiltX * 2}px 60px rgba(0, 0, 0, 0.4),
        inset 0 1px 2px rgba(255, 255, 255, 0.15),
        0 0 40px rgba(222, 203, 183, ${Math.abs(cursorX/cardWidth) * 0.1})
      `;
    });
    
    mainCard.addEventListener('mouseleave', () => {
      // Smooth reset transition
      mainCard.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.8, 0.25, 1), border-color 0.8s, box-shadow 0.8s';
      mainCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
      mainCard.style.borderColor = 'var(--color-beige-border)';
      mainCard.style.boxShadow = 'var(--card-shadow)';
      
      // Clean inline transition style after animation completed
      setTimeout(() => {
        mainCard.style.transition = '';
      }, 800);
    });
  }

  // 6. Liquid glow hover spotlight effect on link items
  const glassButtons = document.querySelectorAll('.glass-button');
  glassButtons.forEach(button => {
    button.addEventListener('mousemove', (e) => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      button.style.setProperty('--x', `${x}px`);
      button.style.setProperty('--y', `${y}px`);
    });
  });

  // 7. Periodic lightsweep trigger to animate links automatically
  function autoLightsweep() {
    const buttons = Array.from(glassButtons);
    let index = 0;
    
    function triggerNext() {
      if (buttons.length === 0) return;
      
      // Remove sweep-active class from all buttons
      buttons.forEach(btn => btn.classList.remove('sweep-active'));
      
      // Trigger sweep on current button
      const currentBtn = buttons[index];
      currentBtn.classList.add('sweep-active');
      
      // Move to next
      index = (index + 1) % buttons.length;
      
      // Wait for next trigger (between 3 to 5 seconds)
      setTimeout(triggerNext, 4000);
    }
    
    // Start loop after initial load
    setTimeout(triggerNext, 2000);
  }

  // 8. Video Audio Toggle Controller
  const soundToggleBtn = document.getElementById('sound-toggle');
  const bgVideo = document.getElementById('bg-video');
  
  if (soundToggleBtn && bgVideo) {
    soundToggleBtn.addEventListener('click', () => {
      const muteIcon = soundToggleBtn.querySelector('.mute-icon');
      const unmuteIcon = soundToggleBtn.querySelector('.unmute-icon');
      
      // Toggle muted status
      bgVideo.muted = !bgVideo.muted;
      
      if (bgVideo.muted) {
        // Muted: show mute icon, hide unmute icon
        muteIcon.classList.remove('hidden');
        unmuteIcon.classList.add('hidden');
        soundToggleBtn.setAttribute('title', 'Activer le son');
        soundToggleBtn.setAttribute('aria-label', 'Activer le son');
      } else {
        // Unmuted: hide mute icon, show unmute icon
        muteIcon.classList.add('hidden');
        unmuteIcon.classList.remove('hidden');
        soundToggleBtn.setAttribute('title', 'Désactiver le son');
        soundToggleBtn.setAttribute('aria-label', 'Désactiver le son');
      }
    });
  }

  // Initial runs
  fetchDiscordStatus();
  autoLightsweep();
  
  // Refresh status in real-time every 30 seconds
  setInterval(fetchDiscordStatus, 30000);
});
