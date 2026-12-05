import { ImageResponse } from 'next/og';

export const alt = 'Deep Understanding Validator: do you truly understand your code?';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: 'radial-gradient(circle at 70% 40%, #3b0764 0%, #0a0a0a 60%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 30, color: '#c084fc', marginBottom: 24 }}>Deep Understanding Validator</div>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1, maxWidth: 950 }}>
          Do you truly understand your code?
        </div>
        <div style={{ fontSize: 32, color: '#a3a3a3', marginTop: 32, maxWidth: 950 }}>
          Paste a snippet, answer the AI&apos;s questions, get a score and the gaps it found. No sign-up needed.
        </div>
      </div>
    ),
    size,
  );
}
