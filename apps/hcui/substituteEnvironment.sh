#!/bin/bash

echo $environment

cp /var/www/hcui/$environment/assets/environment.$environment.js /var/www/hcui/$environment/assets/environment.js

# Execute all other paramters
exec "$@"

