import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';

const fields = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
];

function Contactus() {
  const [result, setResult] = useState('');
  const [sending, setSending] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setResult('');
    const formData = new FormData(form);
    formData.append('access_key', '2fbd56fe-8b2d-40bc-b0ef-11d4f0710404');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (data.success) {
        setResult('Message sent. We will get back to you by email.');
        form.reset();
      } else {
        setResult(data.message || 'Your message was not sent. Please try again.');
      }
    } catch (err) {
      setResult('Your message was not sent. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pb-32">
      <PageHeader title="Contact us">
        Questions, feedback or an idea to build together? Write to us here, or email{' '}
        <a href="mailto:raid@iitj.ac.in" className="text-link">raid@iitj.ac.in</a>.
      </PageHeader>

      <div className="wrap">
        <form onSubmit={onSubmit} className="panel panel-still grid max-w-3xl gap-6 p-6 sm:grid-cols-2 sm:p-10" style={{ '--cut': '34px' }}>
          {fields.map(({ name, label, ...input }) => (
            <div key={name}>
              <label htmlFor={name} className="mb-2 block font-head text-lg font-semibold">{label}</label>
              <input id={name} name={name} required className="field" {...input} />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label htmlFor="message" className="mb-2 block font-head text-lg font-semibold">Message</label>
            <textarea id="message" name="message" required rows={6} className="field resize-y" />
          </div>
          <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
            <button type="submit" className="btn" disabled={sending}>{sending ? 'Sending' : 'Send message'}</button>
            <p role="status" className="text-mist">{result}</p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Contactus;
