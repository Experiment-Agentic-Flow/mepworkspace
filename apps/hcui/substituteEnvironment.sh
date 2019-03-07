#!/bin/bash

echo $environment

cp /var/www/assets/environment.$environment.json /var/www/assets/environment.json

# Execute all other paramters
exec "$@"

