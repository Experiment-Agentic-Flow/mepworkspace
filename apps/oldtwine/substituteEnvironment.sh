#!/bin/bash

echo $environment

cp /var/www/assets/environment.$environment.js /var/www/assets/environment.js

# Execute all other paramters
exec "$@"

