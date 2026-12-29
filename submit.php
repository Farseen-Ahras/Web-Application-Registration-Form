<?php
declare(strict_types=1);

$isAjax = (
    isset($_SERVER['HTTP_X_REQUESTED_WITH']) &&
    strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest'
);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    if ($isAjax) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(405);
        echo json_encode([
            'success' => false,
            'message' => 'Method not allowed. Please submit the form using POST.'
        ]);
        exit;
    }
    header('Location: index.html');
    exit;
}

function clean_text(string $key): string {
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

function esc(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$data = [
    'full_name'      => clean_text('full_name'),
    'dob'            => clean_text('dob'),
    'email'          => clean_text('email'),
    'phone'          => clean_text('phone'),
    'gender'         => clean_text('gender'),
    'nationality'    => clean_text('nationality'),
    'street_address' => clean_text('street_address'),
    'city'           => clean_text('city'),
    'state'          => clean_text('state'),
    'postal_code'    => clean_text('postal_code'),
    'country'        => clean_text('country'),
    'program'        => clean_text('program'),
    'intake'         => clean_text('intake'),
    'qualification'  => clean_text('qualification'),
    'gpa'            => clean_text('gpa'),
    'statement'      => clean_text('statement'),
];

$rawInterests = $_POST['interests'] ?? [];
$interests = [];
if (is_array($rawInterests)) {
    foreach ($rawInterests as $item) {
        if (is_string($item)) {
            $trimmed = trim($item);
            if ($trimmed !== '') {
                $interests[] = $trimmed;
            }
        }
    }
}
$declaration = isset($_POST['declaration']) && $_POST['declaration'] === '1';

// Server-side validation
$errors = [];

$requiredLabels = [
    'full_name'      => 'Full Name',
    'dob'            => 'Date of Birth',
    'email'          => 'Email Address',
    'phone'          => 'Phone Number',
    'gender'         => 'Gender',
    'nationality'    => 'Nationality',
    'street_address' => 'Street Address',
    'city'           => 'City',
    'state'          => 'State / Province',
    'postal_code'    => 'Postal / ZIP Code',
    'country'        => 'Country',
    'program'        => 'Program',
    'intake'         => 'Preferred Intake',
    'qualification'  => 'Highest Qualification',
    'gpa'            => 'CGPA / Percentage',
    'statement'      => 'Statement of Purpose',
];

foreach ($requiredLabels as $field => $label) {
    if ($data[$field] === '') {
        $errors[$field] = $label . ' is required.';
    }
}

if ($data['email'] !== '' && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please provide a valid email address.';
}

if ($data['phone'] !== '' && !preg_match('/^[+\d][\d\s().-]{6,20}$/', $data['phone'])) {
    $errors['phone'] = 'Please provide a valid phone number.';
}

if ($data['statement'] !== '' && mb_strlen($data['statement']) < 30) {
    $errors['statement'] = 'Statement of Purpose must be at least 30 characters.';
}

if (count($interests) === 0) {
    $errors['interests'] = 'Select at least one area of interest.';
}

if (!$declaration) {
    $errors['declaration'] = 'You must certify your application details before submitting.';
}

if (!empty($errors)) {
    if ($isAjax) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(422);
        echo json_encode([
            'success' => false,
            'message' => 'Please fix the highlighted validation errors.',
            'errors'  => $errors,
        ]);
        exit;
    }

    http_response_code(422);
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">';
    echo '<title>Validation Error</title><link rel="stylesheet" href="assets/css/styles.css"></head><body>';
    echo '<main class="container main-layout"><section class="card"><h1>Please check your submission</h1><ul>';
    foreach ($errors as $msg) {
        echo '<li>' . esc($msg) . '</li>';
    }
    echo '</ul><p><a class="btn btn-primary" href="index.html">Return to Form</a></p></section></main></body></html>';
    exit;
}

// Format DOB and generate reference metadata
$dobFormatted = $data['dob'];
$dobObj = DateTimeImmutable::createFromFormat('Y-m-d', $data['dob']);
if ($dobObj !== false) {
    $dobFormatted = $dobObj->format('F j, Y');
}

try {
    $randomCode = strtoupper(bin2hex(random_bytes(3)));
} catch (Throwable $e) {
    $randomCode = strtoupper(substr(md5((string) microtime(true)), 0, 6));
}

$referenceId = 'PACE-' . date('Y') . '-' . $randomCode;
$submittedAt = gmdate('M j, Y \a\t H:i \U\T\C');

$payload = array_merge($data, [
    'interests'     => $interests,
    'dob_formatted' => $dobFormatted,
    'reference_id'  => $referenceId,
    'submitted_at'  => $submittedAt,
]);

if ($isAjax) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => true,
        'data'    => $payload,
    ]);
    exit;
}

// Non-JS fallback: render formatted HTML confirmation directly from PHP
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Registration Confirmed — <?php echo esc($referenceId); ?></title>
  <link rel="stylesheet" href="assets/css/styles.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div class="brand">
        <img src="assets/images/pace-logo.svg" alt="P A College Of Engineering Logo" class="brand-logo" width="48" height="48" />
        <div>
          <p class="brand-name">P A College Of Engineering</p>
          <p class="brand-sub">Office of Admissions &amp; Academic Registration</p>
        </div>
      </div>
      <div class="header-meta">
        <span class="term-pill">2026–2027 Academic Intake</span>
      </div>
    </div>
  </header>

  <main class="container main-layout">
    <section class="card receipt-card">
      <div class="receipt-banner">
        <div class="status-badge">
          <span>Registration Confirmed</span>
        </div>
        <div class="receipt-meta">
          <div>
            <span class="meta-label">Reference ID</span>
            <strong><?php echo esc($referenceId); ?></strong>
          </div>
          <div>
            <span class="meta-label">Submitted On</span>
            <strong><?php echo esc($submittedAt); ?></strong>
          </div>
        </div>
      </div>

      <div class="receipt-title-block">
        <h2>Application Summary — <?php echo esc($data['full_name']); ?></h2>
        <p class="receipt-subtitle">Official registration record generated by P A College Of Engineering Online Admissions.</p>
      </div>

      <div class="receipt-grid">
        <div class="receipt-group">
          <h3>Personal Information</h3>
          <dl class="summary-list">
            <div><dt>Full Name</dt><dd><?php echo esc($data['full_name']); ?></dd></div>
            <div><dt>Date of Birth</dt><dd><?php echo esc($dobFormatted); ?></dd></div>
            <div><dt>Gender</dt><dd><?php echo esc($data['gender']); ?></dd></div>
            <div><dt>Nationality</dt><dd><?php echo esc($data['nationality']); ?></dd></div>
            <div><dt>Email Address</dt><dd><?php echo esc($data['email']); ?></dd></div>
            <div><dt>Phone Number</dt><dd><?php echo esc($data['phone']); ?></dd></div>
          </dl>
        </div>

        <div class="receipt-group">
          <h3>Residential Address</h3>
          <dl class="summary-list">
            <div><dt>Street Address</dt><dd><?php echo esc($data['street_address']); ?></dd></div>
            <div><dt>City</dt><dd><?php echo esc($data['city']); ?></dd></div>
            <div><dt>State / Province</dt><dd><?php echo esc($data['state']); ?></dd></div>
            <div><dt>Postal / ZIP Code</dt><dd><?php echo esc($data['postal_code']); ?></dd></div>
            <div><dt>Country</dt><dd><?php echo esc($data['country']); ?></dd></div>
          </dl>
        </div>

        <div class="receipt-group span-2">
          <h3>Program &amp; Academic Details</h3>
          <dl class="summary-list two-col">
            <div><dt>Selected Program</dt><dd><?php echo esc($data['program']); ?></dd></div>
            <div><dt>Preferred Intake</dt><dd><?php echo esc($data['intake']); ?></dd></div>
            <div><dt>Highest Qualification</dt><dd><?php echo esc($data['qualification']); ?></dd></div>
            <div><dt>CGPA / Percentage</dt><dd><?php echo esc($data['gpa']); ?></dd></div>
          </dl>

          <div class="summary-subblock">
            <span class="subblock-label">Areas of Interest</span>
            <div class="tag-list">
              <?php foreach ($interests as $interest): ?>
                <span class="tag"><?php echo esc($interest); ?></span>
              <?php endforeach; ?>
            </div>
          </div>

          <div class="summary-subblock">
            <span class="subblock-label">Statement of Purpose</span>
            <p class="statement-quote"><?php echo esc($data['statement']); ?></p>
          </div>
        </div>
      </div>

      <div class="receipt-actions no-print">
        <a href="index.html" class="btn btn-primary">Submit Another Application</a>
      </div>
    </section>
  </main>
</body>
</html>
