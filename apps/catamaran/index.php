<?php
declare(strict_types=1);
header("X-Content-Type-Options: nosniff");
header("Referrer-Policy: strict-origin-when-cross-origin");
header("X-Robots-Tag: noindex, nofollow");
readfile(__DIR__ . "/index.html");
