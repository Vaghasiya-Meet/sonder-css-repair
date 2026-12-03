import React, { useEffect, useRef, useState } from 'react';
import { usePageSlaterEffects } from '../hooks/useGlobalAnimations';
import { FaqAccordion } from '../components/shared/FaqAccordion';

const STYLE_OPTIONS = [
  'Black & Grey',
  'Fine Line',
  'Illustrative',
  'Neo Traditional',
  'Traditional',
  'Ornamental',
];

const ARTIST_OPTIONS = ['Nick Reed', 'Alex Day', 'Carl Giddings', 'Sophie Rose Hunter'];

const PLACEMENT_OPTIONS = ['Arms', 'Legs', 'Torso', 'Neck & Head', 'Hands & Feet', 'Other'];

type FieldName = 'First Name' | 'Email' | 'Phone' | 'Other Details';

const ERROR_MESSAGES: Record<FieldName, string> = {
  'First Name': 'Add your first name.',
  Email: 'Add an email like name@example.com.',
  Phone: 'Use numbers only, like 07700 900123.',
  'Other Details': 'Tell us a little about your idea.',
};

const VALIDATORS: Record<FieldName, (v: string) => boolean> = {
  'First Name': (v) => v.trim() !== '',
  Email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  Phone: (v) => !v.trim() || /^[0-9 +()\-]{7,}$/.test(v.trim()),
  'Other Details': (v) => v.trim() !== '',
};

interface UploadedSlot {
  name: string;
  error: string | null;
}

export const BookingFormPage: React.FC = () => {
  const scopeRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  usePageSlaterEffects(scopeRef, 'booking');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedArtist, setSelectedArtist] = useState('');
  const [selectedPart, setSelectedPart] = useState('');
  const [details, setDetails] = useState('');
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [alertFields, setAlertFields] = useState<FieldName[]>([]);
  const [uploads, setUploads] = useState<[UploadedSlot, UploadedSlot, UploadedSlot]>([
    { name: '', error: null },
    { name: '', error: null },
    { name: '', error: null },
  ]);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const inputRefs: Record<FieldName, React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>> = {
    'First Name': useRef<HTMLInputElement>(null),
    Email: useRef<HTMLInputElement>(null),
    Phone: useRef<HTMLInputElement>(null),
    'Other Details': useRef<HTMLTextAreaElement>(null),
  };

  const fileInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    document.title = 'Book a Session — Sonder Tattoo London';
  }, []);

  const valuesMap: Record<FieldName, string> = {
    'First Name': firstName,
    Email: email,
    Phone: phone,
    'Other Details': details,
  };

  const fieldStateClass = (name: FieldName) => {
    if (!touched[name]) return '';
    const v = valuesMap[name];
    const good = VALIDATORS[name](v);
    if (!good) return ' is-invalid';
    if (v.trim() !== '') return ' is-valid';
    return '';
  };

  const handleFileChange = (slotIdx: 0 | 1 | 2, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxBytes = 10 * 1024 * 1024;
    setUploads((prev) => {
      const next = [...prev] as [UploadedSlot, UploadedSlot, UploadedSlot];
      if (file.size > maxBytes) {
        next[slotIdx] = { name: '', error: 'Upload failed. Max size for files is 10 MB.' };
      } else {
        next[slotIdx] = { name: file.name, error: null };
      }
      return next;
    });
  };

  const handleRemoveFile = (slotIdx: 0 | 1 | 2) => {
    const ref = fileInputRefs[slotIdx].current;
    if (ref) ref.value = '';
    setUploads((prev) => {
      const next = [...prev] as [UploadedSlot, UploadedSlot, UploadedSlot];
      next[slotIdx] = { name: '', error: null };
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allFields: FieldName[] = ['First Name', 'Phone', 'Email', 'Other Details'];
    setTouched({
      'First Name': true,
      Phone: true,
      Email: true,
      'Other Details': true,
    });

    const bad = allFields.filter((f) => !VALIDATORS[f](valuesMap[f]));
    if (bad.length > 0) {
      setAlertFields(bad);
      requestAnimationFrame(() => {
        const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        alertRef.current?.scrollIntoView({ block: 'center', behavior: rm ? 'auto' : 'smooth' });
        alertRef.current?.focus({ preventScroll: true });
      });
      return;
    }

    setAlertFields([]);
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setSubmitted(true);
    }, 450);
  };

  const renderFieldMsg = (name: FieldName) => {
    const id = `form-msg-${name.replace(/\W/g, '')}`;
    return (
      <div id={id} className="form_msg">
        <svg className="form_msg_icon" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" />
          <path d="M8 4.5v4.2M8 10.9v.1" />
        </svg>
        <span className="form_msg_text">{ERROR_MESSAGES[name]}</span>
      </div>
    );
  };

  return (
    <div ref={scopeRef} className="u-display-contents">
      <section className="u-section u-padding-top-large u-padding-bottom-small">
        <div className="u-container u-container-full u-width-full">
          <div
            data-marquee-duplicate="2"
            data-marquee-scroll-direction-target=""
            data-marquee-direction="left"
            data-marquee-status="normal"
            data-marquee-speed="15"
            data-marquee-scroll-speed="10"
            className="marquee-advanced"
          >
            <div data-marquee-scroll-target="" className="marquee-advanced__scroll">
              <div data-marquee-collection-target="" className="marquee-advanced__collection">
                <div className="marquee-advanced__item">
                  <div
                    data-number="-1"
                    data-wf--typography-heading--variant="display1"
                    className="u-heading w-variant-41c609dc-9c80-9eef-75df-03bf0eea00b4 w-richtext u-white-space-nowrap u-text-transform-italic u-margin-bottom-0"
                  >
                    <h1>Book a Session</h1>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="u-section u-padding-top-0 u-padding-bottom-0">
        <div className="u-container u-container-full u-width-full">
          <div className="form_component">
            <div className="form_layout">
              <div className="u-container-small">
                <div className="form_stat_wrap">
                  <div
                    data-number="20"
                    data-wf--typography-heading--variant="h2"
                    className="u-heading w-variant-433d40c6-c261-f13f-c899-61d2cadf150f w-richtext u-min-width-auto u-margin-bottom-0"
                  >
                    <h2>Contact</h2>
                  </div>
                  <div
                    aria-hidden="true"
                    data-wf--icon--variant="large"
                    className="u-icon w-variant-004e1ee3-faf9-8df4-6b9d-7a8d0aa017b1 w-embed"
                  >
                    <svg width="72" height="22" viewBox="0 0 72 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M34.8694 7.73434C36.0186 2.95739 27.719 -2.04266 23.3266 0.857629C18.5001 2.55056 14.5419 6.86819 8.89818 8.49551C1.64564 8.9942 -4.43219 7.81308 4.33981 13.2068C9.53661 16.4352 14.4397 16.9995 19.777 13.22C25.2164 10.1753 30.426 6.15952 34.8694 7.73434Z"
                        fill="#355342"
                      />
                      <path
                        d="M49.0801 15.2412C45.2496 16.1336 41.0104 16.3698 37.8694 13.6007C35.5327 10.6086 27.4375 9.99177 31.4468 14.8606C33.7451 18.0496 35.7242 21.3698 40.4486 21.9735C44.1643 22.4066 47.9693 17.4197 49.0801 15.2412Z"
                        fill="#355342"
                      />
                      <path
                        d="M72.0014 13.0232C69.269 8.98116 65.3235 5.41157 60.2161 5.79215C55.4151 5.46407 50.7673 7.85254 47.0645 10.8841C49.848 11.5402 55.3257 17.3015 58.6966 14.7424C62.4378 11.8552 68.7071 13.0888 72.0014 13.0232Z"
                        fill="#355342"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="form_wrap u-container-small w-form">
              {!submitted ? (
                <form
                  noValidate
                  onSubmit={handleSubmit}
                  className={`form_element${sending ? ' is-sending' : ''}`}
                  id="wf-form-Booking-Form"
                >
                  {alertFields.length > 0 && (
                    <div ref={alertRef} className="form_alert" role="alert" tabIndex={-1}>
                      <div className="form_alert_title u-text-style-h5">
                        <span className="form_alert_count">
                          {alertFields.length === 1
                            ? '1 thing needs'
                            : `${alertFields.length} things need`}
                        </span>{' '}
                        a look
                      </div>
                      <ul className="form_alert_list" role="list">
                        {alertFields.map((f) => (
                          <li key={f} className="form_alert_item">
                            <a
                              className="form_alert_link"
                              href={`#${f}`}
                              data-pt-ignore=""
                              onClick={(e) => {
                                e.preventDefault();
                                const target = inputRefs[f].current;
                                const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                                target?.scrollIntoView({ block: 'center', behavior: rm ? 'auto' : 'smooth' });
                                target?.focus({ preventScroll: true });
                              }}
                            >
                              {f}: {ERROR_MESSAGES[f]}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Details */}
                  <fieldset data-wf--form-fieldset--layout="grid-2-column" className="form_fieldset_wrap">
                    <legend data-wf--form-label-text--variant="visible" className="form_label_text">
                      <span className="u-text-style-label2">Your details</span>
                    </legend>
                    <div
                      role="none"
                      className="form_fieldset_list w-variant-14c165fa-7397-02ef-8dc0-6e307b6c980f"
                    >
                      <label data-trigger="focus" className={`form_label_wrap${fieldStateClass('First Name')}`}>
                        <span data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">First Name</span>
                          <span>*</span>
                        </span>
                        <input
                          ref={inputRefs['First Name'] as React.RefObject<HTMLInputElement>}
                          name="First Name"
                          type="text"
                          placeholder="Sam"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          onBlur={() => {
                            if (firstName || touched['First Name']) {
                              setTouched((p) => ({ ...p, 'First Name': true }));
                            }
                          }}
                          aria-invalid={touched['First Name'] ? !VALIDATORS['First Name'](firstName) : undefined}
                          aria-describedby="form-msg-FirstName"
                          inputMode="text"
                          autoComplete="given-name"
                          className="form_field"
                        />
                        {renderFieldMsg('First Name')}
                      </label>

                      <label data-trigger="focus" className="form_label_wrap">
                        <span data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">Last Name</span>
                        </span>
                        <input
                          name="Last Name"
                          type="text"
                          placeholder="Taylor"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          inputMode="text"
                          autoComplete="family-name"
                          className="form_field"
                        />
                      </label>

                      <label data-trigger="focus" className={`form_label_wrap${fieldStateClass('Phone')}`}>
                        <span data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">Phone</span>
                          <span className="form_opt">(optional)</span>
                        </span>
                        <input
                          ref={inputRefs.Phone as React.RefObject<HTMLInputElement>}
                          name="Phone"
                          type="tel"
                          placeholder="07700 900123"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          onBlur={() => {
                            if (phone || touched.Phone) setTouched((p) => ({ ...p, Phone: true }));
                          }}
                          aria-invalid={touched.Phone ? !VALIDATORS.Phone(phone) : undefined}
                          aria-describedby="form-msg-Phone"
                          inputMode="tel"
                          autoComplete="tel"
                          className="form_field"
                        />
                        {renderFieldMsg('Phone')}
                      </label>

                      <label data-trigger="focus" className={`form_label_wrap${fieldStateClass('Email')}`}>
                        <span data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">Email</span>
                          <span>*</span>
                        </span>
                        <input
                          ref={inputRefs.Email as React.RefObject<HTMLInputElement>}
                          name="Email"
                          type="email"
                          placeholder="sam@email.com"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onBlur={() => {
                            if (email || touched.Email) setTouched((p) => ({ ...p, Email: true }));
                          }}
                          aria-invalid={touched.Email ? !VALIDATORS.Email(email) : undefined}
                          aria-describedby="form-msg-Email"
                          inputMode="email"
                          autoComplete="email"
                          className="form_field"
                        />
                        {renderFieldMsg('Email')}
                      </label>
                    </div>
                  </fieldset>

                  {/* Style Pills */}
                  <fieldset data-wf--form-fieldset--layout="flex-horizontal" className="form_fieldset_wrap">
                    <legend
                      data-wf--form-label-text--variant="hidden"
                      className="form_label_text w-variant-46933b79-cf19-81b4-bc00-8af5c19b08b3"
                    >
                      <span className="u-text-style-label2">Style</span>
                    </legend>
                    <div
                      role="none"
                      className="form_fieldset_list w-variant-ccbf2df7-16d0-30d7-0afb-0df098785596"
                    >
                      <fieldset data-wf--form-fieldset--layout="flex-horizontal" className="form_fieldset_wrap">
                        <legend data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">What style?</span>
                        </legend>
                        <div className="form_fieldset_list w-variant-ccbf2df7-16d0-30d7-0afb-0df098785596">
                          {STYLE_OPTIONS.map((st) => (
                            <div key={st} role="none" data-state="checked" className="form_ui_item">
                              <label
                                data-wf--check-ui--settings-variant="radio"
                                data-state="checked"
                                data-trigger="hover focus"
                                className="button_pill_wrap"
                              >
                                <input
                                  type="radio"
                                  name="Style"
                                  className="form_ui_input"
                                  value={st}
                                  checked={selectedStyle === st}
                                  onChange={() => setSelectedStyle(st)}
                                />
                                <span className="button_pill_line" />
                                <span className="button_pill_dot" />
                                <span className="button_pill_text">{st}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  </fieldset>

                  {/* Artist & Placement Pills */}
                  <fieldset data-wf--form-fieldset--layout="grid-2-column" className="form_fieldset_wrap">
                    <legend
                      data-wf--form-label-text--variant="hidden"
                      className="form_label_text w-variant-46933b79-cf19-81b4-bc00-8af5c19b08b3"
                    >
                      <span className="u-text-style-label2">Artist and placement</span>
                    </legend>
                    <div
                      role="none"
                      className="form_fieldset_list w-variant-14c165fa-7397-02ef-8dc0-6e307b6c980f"
                    >
                      <fieldset data-wf--form-fieldset--layout="flex-horizontal" className="form_fieldset_wrap">
                        <legend data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">Who with?</span>
                        </legend>
                        <div className="form_fieldset_list w-variant-ccbf2df7-16d0-30d7-0afb-0df098785596">
                          {ARTIST_OPTIONS.map((art) => (
                            <div key={art} role="none" data-state="checked" className="form_ui_item">
                              <label
                                data-wf--check-ui--settings-variant="radio"
                                data-state="checked"
                                data-trigger="hover focus"
                                className="button_pill_wrap"
                              >
                                <input
                                  type="radio"
                                  name="Artist"
                                  className="form_ui_input"
                                  value={art}
                                  checked={selectedArtist === art}
                                  onChange={() => setSelectedArtist(art)}
                                />
                                <span className="button_pill_line" />
                                <span className="button_pill_dot" />
                                <span className="button_pill_text">{art}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      </fieldset>

                      <fieldset data-wf--form-fieldset--layout="flex-horizontal" className="form_fieldset_wrap">
                        <legend data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">Where?</span>
                        </legend>
                        <div className="form_fieldset_list w-variant-ccbf2df7-16d0-30d7-0afb-0df098785596">
                          {PLACEMENT_OPTIONS.map((part) => (
                            <div key={part} role="none" data-state="checked" className="form_ui_item">
                              <label
                                data-wf--check-ui--settings-variant="radio"
                                data-state="checked"
                                data-trigger="hover focus"
                                className="button_pill_wrap"
                              >
                                <input
                                  type="radio"
                                  name="Body Part"
                                  className="form_ui_input"
                                  value={part}
                                  checked={selectedPart === part}
                                  onChange={() => setSelectedPart(part)}
                                />
                                <span className="button_pill_line" />
                                <span className="button_pill_dot" />
                                <span className="button_pill_text">{part}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  </fieldset>

                  {/* Other Details */}
                  <fieldset data-wf--form-fieldset--layout="flex-vertical" className="form_fieldset_wrap">
                    <legend
                      data-wf--form-label-text--variant="hidden"
                      className="form_label_text w-variant-46933b79-cf19-81b4-bc00-8af5c19b08b3"
                    >
                      <span className="u-text-style-label2">Your idea</span>
                    </legend>
                    <div role="none" className="form_fieldset_list">
                      <label
                        data-trigger="focus"
                        className={`form_label_wrap u-column-2${fieldStateClass('Other Details')}`}
                      >
                        <span data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">Other Details</span>
                          <span>*</span>
                        </span>
                        <textarea
                          ref={inputRefs['Other Details'] as React.RefObject<HTMLTextAreaElement>}
                          name="Other Details"
                          maxLength={1000}
                          placeholder="Describe your idea so we can get a vibe for what you want..."
                          required
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                          onBlur={() => {
                            if (details || touched['Other Details']) {
                              setTouched((p) => ({ ...p, 'Other Details': true }));
                            }
                          }}
                          aria-invalid={
                            touched['Other Details'] ? !VALIDATORS['Other Details'](details) : undefined
                          }
                          aria-describedby="form-msg-OtherDetails"
                          className="form_field is-textarea"
                        />
                        {renderFieldMsg('Other Details')}
                        <div
                          className={`form_count u-text-style-small${details.length > 900 ? ' is-near' : ''}`}
                          aria-live="polite"
                        >
                          <span className="form_count_n">{details.length}</span> / 1000
                        </div>
                      </label>
                    </div>
                  </fieldset>

                  {/* Reference Images */}
                  <fieldset data-wf--form-fieldset--layout="flex-vertical" className="form_fieldset_wrap">
                    <legend
                      data-wf--form-label-text--variant="hidden"
                      className="form_label_text w-variant-46933b79-cf19-81b4-bc00-8af5c19b08b3"
                    >
                      <span className="u-text-style-label2">Reference images</span>
                    </legend>
                    <div role="none" className="form_fieldset_list">
                      <fieldset data-wf--form-fieldset--layout="flex-horizontal" className="form_fieldset_wrap">
                        <legend data-wf--form-label-text--variant="visible" className="form_label_text">
                          <span className="u-text-style-label2">
                            Please send the tattoo references and inspiration images you’d like to share
                            with the artist
                          </span>
                        </legend>
                        <div className="form_fieldset_list w-variant-ccbf2df7-16d0-30d7-0afb-0df098785596">
                          {([0, 1, 2] as const).map((slotIdx) => {
                            const slot = uploads[slotIdx];
                            const inputId = `Image-${slotIdx + 1}`;
                            return (
                              <div key={inputId} className="file-upload w-file-upload">
                                {!slot.name && (
                                  <div className="file_upload_state w-file-upload-default">
                                    <input
                                      ref={fileInputRefs[slotIdx]}
                                      className="w-file-upload-input"
                                      accept="image/*,.pdf"
                                      name={inputId}
                                      aria-hidden="true"
                                      type="file"
                                      id={inputId}
                                      tabIndex={-1}
                                      onChange={(e) => handleFileChange(slotIdx, e)}
                                    />
                                    <label
                                      htmlFor={inputId}
                                      role="button"
                                      tabIndex={0}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          fileInputRefs[slotIdx].current?.click();
                                        }
                                      }}
                                      className="file_upload w-file-upload-label"
                                    >
                                      <div className="u-text-style-h6 w-inline-block">
                                        Add image {slotIdx + 1}
                                      </div>
                                    </label>
                                  </div>
                                )}

                                {slot.name && (
                                  <div className="file_upload_state w-file-upload-success">
                                    <div className="uploaded-file w-file-upload-file">
                                      <div className="u-text-style-h5 w-file-upload-file-name">
                                        {slot.name}
                                      </div>
                                      <div
                                        aria-label={`Remove image ${slotIdx + 1}`}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => handleRemoveFile(slotIdx)}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            handleRemoveFile(slotIdx);
                                          }
                                        }}
                                        className="w-file-remove-link"
                                      >
                                        <div className="w-icon-file-upload-remove">×</div>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {slot.error && (
                                  <div className="file_upload_state w-file-upload-error">
                                    <div className="u-text-style-main w-file-upload-error-msg">
                                      {slot.error}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </fieldset>
                    </div>
                  </fieldset>

                  <div className="u-button-wrapper u-margin-top-0">
                    <div className="u-display-contents">
                      <div
                        data-wf--button-main--variant="primary"
                        data-button=" "
                        data-trigger="hover focus"
                        className="button_main_wrap"
                      >
                        <div
                          data-wf--clickable--variant="focus-ring-outside"
                          className="clickable_wrap u-cover-absolute"
                        >
                          <button type="submit" aria-label="Send it over" className="clickable_btn" />
                        </div>
                        <div className="button_main_inner">
                          <div className="button_main_line" />
                          <div className="button_main_element">
                            <div aria-hidden="true" className="button_main_text u-text-style-h5">
                              {sending ? 'Sending…' : 'Send it over'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              ) : (
                <div
                  className="form_success_wrap w-form-done"
                  style={{ display: 'block' }}
                  role="status"
                  aria-live="polite"
                >
                  <div className="form_success_text">
                    We&apos;ve got your idea. We&apos;ll reply by email soon, with the next steps.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <FaqAccordion extraTitleClassName="faq_title" />
    </div>
  );
};
