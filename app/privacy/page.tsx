export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h1>

      <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-gray-200 space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Privacy First Design</h2>
          <p className="text-gray-700 leading-relaxed">
            This application is designed with privacy as a core principle. All emotion detection
            and processing happens entirely on your device using your webcam. No video frames,
            images, or raw data are sent to our servers by default.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">What Data is Processed</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>
              <strong>Video Processing:</strong> All video processing happens in your browser.
              Frames are never uploaded to our servers.
            </li>
            <li>
              <strong>Session Summaries:</strong> Only when you explicitly choose to save a
              session, we store a summary containing:
              <ul className="list-circle list-inside ml-6 mt-2">
                <li>Session start and end times</li>
                <li>Emotion labels and confidence scores</li>
                <li>Aggregated statistics (no individual frames)</li>
              </ul>
            </li>
            <li>
              <strong>No Personal Identifiers:</strong> We do not store any information that can
              identify you personally unless you provide it (e.g., email for authentication).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Privacy Modes</h2>
          <div className="space-y-3">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">On-Device Only (Default)</h3>
              <p className="text-gray-700 text-sm">
                No data is stored on servers. All processing happens locally. You can export data
                as JSON or CSV files to your device.
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">Save Summaries</h3>
              <p className="text-gray-700 text-sm">
                Only session summaries are saved to our servers. No video frames or images are
                stored. This allows you to access your insights across devices.
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">Save Timeline</h3>
              <p className="text-gray-700 text-sm">
                Session summaries and event timelines are saved. Still no video frames or images.
                This provides more detailed historical analysis.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Data Deletion</h2>
          <p className="text-gray-700 leading-relaxed">
            You can delete your saved sessions at any time through the Insights page. Deleted
            sessions are permanently removed from our servers and cannot be recovered.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Third-Party Services</h2>
          <p className="text-gray-700 leading-relaxed">
            This application uses face-api.js for emotion detection, which runs entirely in your
            browser. We do not use any third-party analytics or tracking services.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Responsible Use</h2>
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
            <p className="text-gray-800 font-semibold mb-2">Important Disclaimer:</p>
            <p className="text-gray-700 text-sm">
              Emotion detection technology is imperfect and should not be used for medical,
              diagnostic, or legal decisions. This tool is for entertainment and personal insight
              purposes only.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Contact</h2>
          <p className="text-gray-700 leading-relaxed">
            If you have questions about this privacy policy or how your data is handled, please
            contact us through the application.
          </p>
        </section>

        <section className="pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </section>
      </div>
    </div>
  );
}

