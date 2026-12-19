// Mobile navigation
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', isOpen);
  navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation');
  });
});

// Reveal sections as they enter the viewport.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

// Keep the footer year current.
document.querySelector('#year').textContent = new Date().getFullYear();

// Show a compact back-to-top control after the visitor starts scrolling.
const backToTop = document.querySelector('#back-to-top');
const updateBackToTop = () => {
  backToTop.classList.toggle('is-visible', window.scrollY > 420);
};

window.addEventListener('scroll', updateBackToTop, { passive: true });
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
updateBackToTop();

// EmailJS configuration. Add the values from your EmailJS account before publishing.
const EMAILJS_CONFIG = {
  publicKey: '06pvbDxnRaItpQ58J',
  serviceId: 'service_7hmvhje',
  notificationTemplateId: 'template_ujjut2f',
  autoReplyTemplateId: 'template_7y9n4ae'
};

const contactForm = document.querySelector('#contact-form');
const contactStatus = contactForm.querySelector('.form-status');
const contactSubmitButton = contactForm.querySelector('button[type="submit"]');
const contactSubmitLabel = contactSubmitButton.textContent;

if (EMAILJS_CONFIG.publicKey && window.emailjs) {
  emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
}

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = contactForm.elements.name.value.trim();
  const email = contactForm.elements.email.value.trim();
  const subject = contactForm.elements.subject.value.trim();
  const message = contactForm.elements.message.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || !email || !subject || !message) {
    contactStatus.className = 'form-status is-error';
    contactStatus.textContent = 'Please complete all fields before sending.';
    return;
  }

  if (!emailPattern.test(email)) {
    contactStatus.className = 'form-status is-error';
    contactStatus.textContent = 'Please enter a valid email address.';
    return;
  }

  if (!email) {
    contactStatus.className = 'form-status is-error';
    contactStatus.textContent = 'Please enter your email address before sending.';
    return;
  }

  if (!window.emailjs || !EMAILJS_CONFIG.publicKey || !EMAILJS_CONFIG.serviceId || !EMAILJS_CONFIG.notificationTemplateId || !EMAILJS_CONFIG.autoReplyTemplateId) {
    contactStatus.className = 'form-status is-error';
    contactStatus.innerHTML = 'The contact form is temporarily unavailable. Please email <a href="mailto:marielquinez0@gmail.com">marielquinez0@gmail.com</a> directly.';
    return;
  }

  contactSubmitButton.disabled = true;
  contactSubmitButton.setAttribute('aria-busy', 'true');
  contactSubmitButton.textContent = 'Sending…';
  contactStatus.className = 'form-status';
  contactStatus.textContent = 'Sending your message…';

  const sharedTemplateParams = {
    name,
    email,
    subject,
    message
  };

  const notificationParams = {
    ...sharedTemplateParams,
    from_name: 'Mariel Clarisse Quinez',
    reply_to: 'marielquinez0@gmail.com',
    to_email: 'marielquinez0@gmail.com'
  };

  const autoReplyParams = {
    ...sharedTemplateParams,
    from_name: 'Mariel Clarisse Quinez',
    reply_to: 'marielquinez0@gmail.com',
    subject: 'Thank You for Contacting Me!'
  };

  try {
    const results = await Promise.allSettled([
      emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.notificationTemplateId, notificationParams),
      emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.autoReplyTemplateId, {
        ...autoReplyParams
      })
    ]);
    const [notificationResult, autoReplyResult] = results;
    const notificationSent = notificationResult.status === 'fulfilled';
    const autoReplySent = autoReplyResult.status === 'fulfilled';

    if (!notificationSent) {
      console.error('EmailJS notification failed:', {
        status: notificationResult.reason?.status,
        text: notificationResult.reason?.text,
        error: notificationResult.reason
      });
    }

    if (!autoReplySent) {
      const autoReplyError = autoReplyResult.reason;
      const autoReplyErrorDetails = {
        serviceId: EMAILJS_CONFIG.serviceId,
        templateId: EMAILJS_CONFIG.autoReplyTemplateId,
        recipientVariable: autoReplyParams.email,
        status: autoReplyError?.status ?? autoReplyError?.response?.status ?? 'unknown',
        text: autoReplyError?.text ?? autoReplyError?.response?.text ?? autoReplyError?.message ?? String(autoReplyError),
        error: autoReplyError
      };
      console.error('EmailJS auto-reply failed (raw error):', autoReplyError);
      console.error('EmailJS auto-reply failed (full response):', autoReplyErrorDetails);
      console.error('EmailJS auto-reply HTTP status:', autoReplyErrorDetails.status);
      console.error('EmailJS auto-reply response text:', autoReplyErrorDetails.text);
    }

    if (notificationSent && autoReplySent) {
      contactStatus.className = 'form-status is-success';
      contactStatus.textContent = 'Your message was sent successfully. A confirmation email is on its way.';
      contactForm.reset();
    } else if (notificationSent) {
      contactStatus.className = 'form-status is-error';
      contactStatus.textContent = 'Your message reached me, but the confirmation email could not be delivered.';
      contactForm.reset();
    } else if (autoReplySent) {
      contactStatus.className = 'form-status is-error';
      contactStatus.textContent = 'A confirmation email was sent, but your message could not reach me. Please try again.';
    } else {
      contactStatus.className = 'form-status is-error';
      contactStatus.textContent = 'Your message could not be sent. Please try again or email me directly.';
    }
  } catch (error) {
    console.error('EmailJS delivery failed:', error);
    contactStatus.className = 'form-status is-error';
    contactStatus.textContent = 'Your message could not be sent. Please try again or email me directly.';
  } finally {
    contactSubmitButton.disabled = false;
    contactSubmitButton.removeAttribute('aria-busy');
    contactSubmitButton.textContent = contactSubmitLabel;
  }
});

// BarangayConnect screenshot lightbox.
const lightbox = document.querySelector('#image-lightbox');
const imageTrigger = document.querySelector('.image-lightbox-trigger');
const barangayGalleryItems = [
  { src: 'assets/images/brngyconnect1.png', title: 'BarangayConnect Project Preview' },
  { src: 'assets/images/dashboard.jpg', title: 'Web Dashboard' },
  { src: 'assets/images/guide.jpg', title: "Citizen's Guide" },
  { src: 'assets/images/services.jpg', title: 'Community Services' },
  { src: 'assets/images/emergency.jpg', title: 'Emergency Assistance' },
  { src: 'assets/images/submit.jpg', title: 'Submit a Concern Report' }
];
const barangayLightboxImage = document.querySelector('#barangay-lightbox-image');
const barangayLightboxTitle = document.querySelector('#barangay-lightbox-feature');
const barangayLightboxCounter = document.querySelector('#barangay-lightbox-counter');
const barangayLightboxGallery = document.querySelector('.barangay-lightbox-gallery');
let barangayGalleryIndex = 0;

const resizeBarangayLightbox = () => {
  const current = barangayLightboxGallery.getBoundingClientRect();
  barangayLightboxGallery.style.width = `${current.width}px`;
  barangayLightboxGallery.style.height = `${current.height}px`;
  barangayLightboxGallery.offsetWidth;
  barangayLightboxGallery.style.width = 'fit-content';
  barangayLightboxGallery.style.height = 'auto';
  const target = barangayLightboxGallery.getBoundingClientRect();
  barangayLightboxGallery.style.width = `${target.width}px`;
  barangayLightboxGallery.style.height = `${target.height}px`;
};

const renderBarangayLightbox = () => {
  const item = barangayGalleryItems[barangayGalleryIndex];
  barangayLightboxImage.classList.remove('is-changing');
  window.requestAnimationFrame(() => {
    barangayLightboxImage.src = item.src;
    barangayLightboxImage.alt = item.title;
    barangayLightboxTitle.textContent = item.title;
    barangayLightboxCounter.textContent = `${barangayGalleryIndex + 1} of ${barangayGalleryItems.length}`;
    barangayLightboxImage.classList.add('is-changing');
    if (barangayLightboxImage.complete) resizeBarangayLightbox();
  });
};

barangayLightboxImage.addEventListener('load', resizeBarangayLightbox);
window.addEventListener('resize', () => {
  if (!lightbox.hidden) resizeBarangayLightbox();
});

const closeLightbox = () => {
  lightbox.classList.remove('is-open');
  document.body.classList.remove('lightbox-open');
  window.setTimeout(() => { lightbox.hidden = true; }, 220);
};

imageTrigger.addEventListener('click', () => {
  barangayGalleryIndex = 0;
  renderBarangayLightbox();
  lightbox.hidden = false;
  window.requestAnimationFrame(() => {
    lightbox.classList.add('is-open');
    if (barangayLightboxImage.complete) resizeBarangayLightbox();
  });
  document.body.classList.add('lightbox-open');
});

lightbox.querySelectorAll('[data-lightbox-close]').forEach((element) => {
  element.addEventListener('click', closeLightbox);
});

lightbox.querySelector('[data-gallery-previous]').addEventListener('click', () => {
  barangayGalleryIndex = (barangayGalleryIndex - 1 + barangayGalleryItems.length) % barangayGalleryItems.length;
  renderBarangayLightbox();
});

lightbox.querySelector('[data-gallery-next]').addEventListener('click', () => {
  barangayGalleryIndex = (barangayGalleryIndex + 1) % barangayGalleryItems.length;
  renderBarangayLightbox();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
});

// Keep the Key Features panel centered in the viewport when opened.
const projectDetails = document.querySelector('.project-details');
const projectDetailsSummary = projectDetails.querySelector('summary');
const projectDetailsClose = document.createElement('button');
projectDetailsClose.type = 'button';
projectDetailsClose.className = 'details-modal-close';
projectDetailsClose.setAttribute('aria-label', 'Close Key Features modal');
projectDetailsClose.textContent = '×';
projectDetails.querySelector('.details-content').prepend(projectDetailsClose);

const closeProjectDetails = () => {
  if (!projectDetails.open || projectDetails.classList.contains('is-closing')) return;
  projectDetails.classList.add('is-closing');
  window.setTimeout(() => {
    projectDetails.open = false;
    projectDetails.classList.remove('is-closing');
  }, 180);
};

projectDetails.addEventListener('toggle', () => {
  document.body.classList.toggle('details-modal-open', projectDetails.open);
});

projectDetails.addEventListener('click', (event) => {
  if (event.target === projectDetails) closeProjectDetails();
});

projectDetailsSummary.addEventListener('click', (event) => {
  if (projectDetails.open) {
    event.preventDefault();
    closeProjectDetails();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && projectDetails.open) closeProjectDetails();
});

projectDetailsClose.addEventListener('click', closeProjectDetails);

// E-Lista project gallery.
const elistaGalleryItems = [
  { src: 'assets/images/dentaldashboard.png', title: 'E-Lista Dashboard' },
  { src: 'assets/images/dentalappointments.png', title: 'Appointments Management' },
  { src: 'assets/images/dentalpatients.png', title: 'Patients Management' },
  { src: 'assets/images/dentaldentist.png', title: 'Dentist Management' },
  { src: 'assets/images/dentalservices.png', title: 'Dental Services' }
];
const elistaLightbox = document.querySelector('#elista-lightbox');
const elistaImage = elistaLightbox.querySelector('.elista-lightbox-image');
const elistaTitle = elistaLightbox.querySelector('.elista-lightbox-feature');
const elistaCounter = elistaLightbox.querySelector('.elista-lightbox-counter');
let elistaGalleryIndex = 0;

const renderElistaGallery = () => {
  const item = elistaGalleryItems[elistaGalleryIndex];
  elistaImage.src = item.src;
  elistaImage.alt = item.title;
  elistaTitle.textContent = item.title;
  elistaCounter.textContent = `${elistaGalleryIndex + 1} of ${elistaGalleryItems.length}`;
};

const closeElistaLightbox = () => {
  elistaLightbox.classList.remove('is-open');
  document.body.classList.remove('lightbox-open');
  window.setTimeout(() => { elistaLightbox.hidden = true; }, 220);
};

document.querySelector('.elista-image-trigger').addEventListener('click', () => {
  elistaGalleryIndex = 0;
  renderElistaGallery();
  elistaLightbox.hidden = false;
  window.requestAnimationFrame(() => elistaLightbox.classList.add('is-open'));
  document.body.classList.add('lightbox-open');
});

elistaLightbox.querySelectorAll('[data-elista-lightbox-close]').forEach((element) => {
  element.addEventListener('click', closeElistaLightbox);
});
elistaLightbox.querySelector('[data-elista-previous]').addEventListener('click', () => {
  elistaGalleryIndex = (elistaGalleryIndex - 1 + elistaGalleryItems.length) % elistaGalleryItems.length;
  renderElistaGallery();
});
elistaLightbox.querySelector('[data-elista-next]').addEventListener('click', () => {
  elistaGalleryIndex = (elistaGalleryIndex + 1) % elistaGalleryItems.length;
  renderElistaGallery();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !elistaLightbox.hidden) closeElistaLightbox();
});

// Keep the project sequence accurate after removing the empty placeholder card.
const projectSequence = document.querySelectorAll('.project-card .project-number');
['01 / 04 · FEATURED PROJECT', '02 / 04', '03 / 04', '04 / 04'].forEach((label, index) => {
  if (projectSequence[index]) projectSequence[index].textContent = label;
});

// Puppetz project image lightbox.
const puppetzLightbox = document.querySelector('#puppetz-lightbox');
const puppetzImageTrigger = document.querySelector('.puppetz-image-trigger');
const puppetzTitle = 'Puppetz Login Page';

const puppetzLightboxTitle = document.createElement('p');
puppetzLightboxTitle.className = 'puppetz-lightbox-title';
puppetzLightboxTitle.textContent = puppetzTitle;
puppetzLightbox.querySelector('.lightbox-content').insertBefore(
  puppetzLightboxTitle,
  puppetzLightbox.querySelector('.lightbox-content img'),
);

const closePuppetzLightbox = () => {
  puppetzLightbox.classList.remove('is-open');
  document.body.classList.remove('lightbox-open');
  window.setTimeout(() => { puppetzLightbox.hidden = true; }, 220);
};

puppetzImageTrigger.addEventListener('click', () => {
  puppetzLightbox.hidden = false;
  window.requestAnimationFrame(() => puppetzLightbox.classList.add('is-open'));
  document.body.classList.add('lightbox-open');
});

puppetzLightbox.querySelectorAll('[data-puppetz-lightbox-close]').forEach((element) => {
  element.addEventListener('click', closePuppetzLightbox);
});

const puppetzDetails = document.querySelector('.project-details-puppetz');
const puppetzSummary = puppetzDetails.querySelector('summary');
const puppetzClose = document.createElement('button');
puppetzClose.type = 'button';
puppetzClose.className = 'details-modal-close';
puppetzClose.setAttribute('aria-label', 'Close Puppetz Key Features modal');
puppetzClose.textContent = '×';
puppetzDetails.querySelector('.details-content').prepend(puppetzClose);

const closePuppetzDetails = () => {
  if (!puppetzDetails.open || puppetzDetails.classList.contains('is-closing')) return;
  puppetzDetails.classList.add('is-closing');
  window.setTimeout(() => {
    puppetzDetails.open = false;
    puppetzDetails.classList.remove('is-closing');
  }, 180);
};

puppetzDetails.addEventListener('toggle', () => {
  document.body.classList.toggle('details-modal-open', puppetzDetails.open);
});
puppetzDetails.addEventListener('click', (event) => {
  if (event.target === puppetzDetails) closePuppetzDetails();
});
puppetzSummary.addEventListener('click', (event) => {
  if (puppetzDetails.open) {
    event.preventDefault();
    closePuppetzDetails();
  }
});
puppetzClose.addEventListener('click', closePuppetzDetails);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !puppetzLightbox.hidden) closePuppetzLightbox();
  if (event.key === 'Escape' && puppetzDetails.open) closePuppetzDetails();
});

// Normalize actions for project cards that do not yet have a verified external URL.
const createUnavailableProjectButton = () => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'project-link view-project-btn';
  button.textContent = 'View Project';
  button.disabled = true;
  button.title = 'A live demo or repository URL has not been provided yet.';
  button.setAttribute('aria-disabled', 'true');
  return button;
};

const createProjectDetails = (card, heading, paragraphs, projectUrl = '') => {
  const content = card.querySelector('.project-content');
  const actions = document.createElement('div');
  actions.className = 'project-actions';

  const details = document.createElement('details');
  details.className = 'project-details generated-project-details';
  details.innerHTML = `<summary>View Details</summary><div class="details-content"><h4>${heading}</h4>${paragraphs.map((paragraph) => paragraph.trim().startsWith('<div') || paragraph.trim().startsWith('<ul') ? paragraph : `<p>${paragraph}</p>`).join('')}</div>`;

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'details-modal-close';
  close.setAttribute('aria-label', `Close ${heading} details`);
  close.textContent = '×';
  details.querySelector('.details-content').prepend(close);

  const closeDetails = () => {
    details.open = false;
    document.body.classList.remove('details-modal-open');
  };
  details.addEventListener('toggle', () => {
    document.body.classList.toggle('details-modal-open', details.open);
  });
  close.addEventListener('click', closeDetails);
  details.addEventListener('click', (event) => {
    if (event.target === details) closeDetails();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && details.open) closeDetails();
  });

  const projectButton = projectUrl ? Object.assign(document.createElement('a'), {
    href: projectUrl,
    target: '_blank',
    rel: 'noopener noreferrer',
    className: 'project-link view-project-btn',
    textContent: 'View Project'
  }) : createUnavailableProjectButton();
  actions.append(projectButton, details);
  content.append(actions);
};

const elistaCard = document.querySelector('.project-card-elista');
if (elistaCard && !elistaCard.querySelector('.project-actions')) {
  createProjectDetails(elistaCard, 'Key Features', [
    '<div class="feature-grid"><div><b>▦ Dashboard Overview</b><small>Provides an organized overview of dental clinic activities.</small></div><div><b>◷ Appointment Management</b><small>Organizes and manages dental appointments.</small></div><div><b>♙ Patient Management</b><small>Maintains and organizes patient information.</small></div><div><b>◎ Dentist Management</b><small>Provides a section for managing dentist information.</small></div><div><b>▤ Dental Services Management</b><small>Displays and manages available dental services.</small></div></div>'
  ], 'https://github.com/mclarisseee/elista');
}

const findItCard = document.querySelectorAll('.project-card')[2];
if (findItCard) {
  findItCard.classList.add('project-card-findit');
  const findItContent = findItCard.querySelector('.project-content');
  const findItTitle = findItContent.querySelector('h3');
  const findItDescription = findItContent.querySelector('p:not(.project-number)');
  const oldFindItRole = findItContent.querySelector('.project-role');
  const oldFindItTags = findItContent.querySelector('.tag-list');
  const oldFindItLink = findItContent.querySelector('a.project-link');

  findItTitle.textContent = 'FindIt';
  findItDescription.textContent = 'FindIt is a Lost and Found application developed for Our Lady of Fatima University (OLFU) – Antipolo. It serves as a centralized platform where the OLFU community can manage and coordinate lost and found items.';
  if (oldFindItRole) oldFindItRole.remove();
  if (oldFindItTags) oldFindItTags.remove();
  if (oldFindItLink) oldFindItLink.remove();

  const findItRole = document.createElement('p');
  findItRole.className = 'project-role';
  findItRole.innerHTML = '<strong>App Creator – UI and Backend Development</strong> — responsible for creating the user interface and backend functionality of the application.';
  findItContent.insertBefore(findItRole, findItContent.querySelector('.project-actions'));

  createProjectDetails(findItCard, 'Key Features', [
    '<div class="feature-grid"><div><b>▦ Lost Item Reporting</b><small>Allows users to submit reports about items they have lost.</small></div><div><b>▤ Found Item Reporting</b><small>Allows users to report items they have found.</small></div><div><b>◎ Lost and Found Listings</b><small>Displays reported lost and found items for the university community.</small></div><div><b>⌕ Item Information</b><small>Presents relevant details about reported items.</small></div><div><b>◈ User Interface</b><small>Provides an organized and user-friendly interface for accessing the application features.</small></div></div>'
  ], 'https://github.com/mclarisseee/findit');
}

document.querySelectorAll('.project-card').forEach((card) => {
  if (card.classList.contains('project-card-featured') || card.classList.contains('project-card-elista') || card.classList.contains('project-card-findit') || card.classList.contains('project-card-puppetz')) return;

  const placeholderLink = card.querySelector('a.project-link');
  if (placeholderLink && placeholderLink.href === 'https://github.com/') placeholderLink.remove();

  if (!card.querySelector('details.project-details')) {
    const projectTitle = card.querySelector('h3')?.textContent || 'Project details';
    const projectDescription = card.querySelector('.project-content > p:not(.project-number)')?.textContent || '';
    createProjectDetails(card, projectTitle, [projectDescription]);
  }
});
