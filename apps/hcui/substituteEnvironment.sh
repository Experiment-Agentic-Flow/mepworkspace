#!/bin/bash

echo $environment

cp /var/www/hcui/$environment/assets/environment.$environment.json /var/www/hcui/$environment/assets/environment.json

# Execute all other paramters
exec "$@"

