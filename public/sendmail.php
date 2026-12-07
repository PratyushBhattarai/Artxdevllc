<?php
/**
 * ARTX website – Contact form mailer (runs on cPanel).
 *
 * 1. Checks the Cloudflare Turnstile captcha with your SECRET key (bots can't skip it).
 * 2. Emails the message to the team inbox (artxdevllc@gmail.com by default).
 * 3. Replies to the website with JSON: { "ok": true } or { "ok": false, "error": "..." }.
 *
 * The secret key is NOT stored in this file. It lives in a small config file one folder
 * ABOVE public_html (so nobody can open it in a browser and it is never in GitHub):
 *
 *   /home/<your-cpanel-user>/artx-mail-config.php
 *
 *   <?php
 *   return [
 *       'turnstile_secret' => 'YOUR_CLOUDFLARE_SECRET_KEY',
 *       'to'               => 'artxdevllc@gmail.com',
 *       'from'             => 'no-reply@artxdevllc.com',   // an address on your own domain
 *   ];
 *
 * Full setup steps: CONTACT_FORM_SETUP.md in the project.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    reply(405, ['ok' => false, 'error' => 'Please send the form from the website.']);
}

/* ---------- settings ---------- */
$configFile = dirname(__DIR__) . '/artx-mail-config.php';
if (!is_file($configFile)) {
    reply(500, ['ok' => false, 'error' => 'The contact form is not set up yet. Please email artxdevllc@gmail.com.']);
}
$config = require $configFile;
$secret = (string) ($config['turnstile_secret'] ?? '');
$to     = (string) ($config['to'] ?? 'artxdevllc@gmail.com');
$from   = (string) ($config['from'] ?? ('no-reply@' . preg_replace('/^www\./', '', $_SERVER['HTTP_HOST'] ?? 'artxdevllc.com')));

/* ---------- read the form ---------- */
function field(string $key, int $max): string
{
    $value = isset($_POST[$key]) ? trim((string) $_POST[$key]) : '';
    return function_exists('mb_substr') ? mb_substr($value, 0, $max) : substr($value, 0, $max);
}
// no line breaks in anything that goes into an email header
function oneLine(string $value): string
{
    return trim(preg_replace('/[\r\n]+/', ' ', $value));
}

// hidden "website" field: real people never fill it, simple bots do
if (field('website', 200) !== '') {
    reply(200, ['ok' => true]);
}

$firstName = oneLine(field('firstName', 80));
$lastName  = oneLine(field('lastName', 80));
$email     = oneLine(field('email', 160));
$phone     = oneLine(field('phone', 40));
$company   = oneLine(field('company', 160));
$service   = oneLine(field('service', 120));
$planType  = oneLine(field('planType', 80));
$planPrice = oneLine(field('planPrice', 80));
$details   = field('details', 5000);
$sms       = isset($_POST['agreeSms']) ? 'Yes' : 'No';
$token     = field('cf-turnstile-response', 2048);

if ($firstName === '' || $lastName === '' || $details === '') {
    reply(422, ['ok' => false, 'error' => 'Please fill in your name and project details.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reply(422, ['ok' => false, 'error' => 'Please enter a valid email address.']);
}
if ($token === '') {
    reply(422, ['ok' => false, 'error' => 'Please complete the security check.']);
}

/* ---------- check the Cloudflare captcha ---------- */
if ($secret === '') {
    reply(500, ['ok' => false, 'error' => 'The security check is not set up yet. Please email artxdevllc@gmail.com.']);
}
$verifyBody = http_build_query([
    'secret'   => $secret,
    'response' => $token,
    'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '',
]);
$verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
$result = false;
if (function_exists('curl_init')) {
    $ch = curl_init($verifyUrl);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $verifyBody,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
    ]);
    $result = curl_exec($ch);
    curl_close($ch);
} else {
    $result = @file_get_contents($verifyUrl, false, stream_context_create([
        'http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $verifyBody,
            'timeout' => 10,
        ],
    ]));
}
$check = $result ? json_decode($result, true) : null;
if (empty($check['success'])) {
    reply(403, ['ok' => false, 'error' => 'The security check failed. Please try again.']);
}

/* ---------- send the email ---------- */
$name    = $firstName . ' ' . $lastName;
$subject = 'New website message from ' . $name;

$lines = [
    'New message from the ARTX website contact form',
    '----------------------------------------------',
    'Name:     ' . $name,
    'Email:    ' . $email,
    'Phone:    ' . ($phone !== '' ? $phone : '-'),
    'Company:  ' . ($company !== '' ? $company : '-'),
];
if ($service !== '') {
    $lines[] = 'Plan:     ' . trim($service . ' ' . ($planType !== '' ? "($planType)" : '') . ' ' . $planPrice);
}
$lines[] = 'SMS OK:   ' . $sms;
$lines[] = '';
$lines[] = 'Project details:';
$lines[] = $details;
$lines[] = '';
$lines[] = '----------------------------------------------';
$lines[] = 'Sent ' . gmdate('Y-m-d H:i') . ' UTC from ' . ($_SERVER['HTTP_HOST'] ?? 'the website');
$lines[] = 'Reply to this email to answer ' . $firstName . ' directly.';
$body = implode("\r\n", $lines);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: ARTX Website <' . oneLine($from) . '>',
    'Reply-To: ' . str_replace(['<', '>', '"'], '', $name) . ' <' . $email . '>',
    'X-Mailer: PHP/' . phpversion(),
];
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$sent = @mail($to, $encodedSubject, $body, implode("\r\n", $headers), '-f' . $from);
if (!$sent) {
    // some hosts don't allow the -f option
    $sent = @mail($to, $encodedSubject, $body, implode("\r\n", $headers));
}

if (!$sent) {
    reply(500, ['ok' => false, 'error' => "We couldn't send your message right now. Please email artxdevllc@gmail.com."]);
}
reply(200, ['ok' => true]);
