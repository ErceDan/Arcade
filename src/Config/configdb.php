<?php
/**
 * Database configuration.
 *
 * Copy configdb.local.example.php to configdb.local.php to override these
 * values on a local machine or hosting account. The local file is ignored by
 * Git so credentials never end up in the repository.
 */
$localConfig = __DIR__ . '/configdb.local.php';

if (is_file($localConfig)) {
    require $localConfig;
} else {
    $host = getenv('ARCADE_DB_HOST') ?: 'localhost';
    $dbname = getenv('ARCADE_DB_NAME') ?: 'arcade';
    $user = getenv('ARCADE_DB_USER') ?: 'root';
    $password = getenv('ARCADE_DB_PASSWORD') ?: '';
}
