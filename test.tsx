import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { trackPromise } from 'react-promise-tracker';
import {
  Box,
  Grid,
  Typography,
  Button
} from '@mui/material';
import Alert from 'components/controls/Alert';
import TextField from 'components/controls/TextField';
import { AppContext } from 'config/AppContextProvider';
import { AuthContext } from 'dto/AuthContext';
import { RoutePathConstant } from "constant/RoutePathConstant";
import { Batch } from 'dto/batchModule/Batch';
import { batchAction, batchDetails } from 'service/BatchManagementService';
import { JobAction } from 'constant/JobAction';
import { formatDate } from 'util/DateUtil';

const BatchForm = (props: any) => {
  const location = useLocation();
  const jobName = location.state?.jobName;
  const authContext: AuthContext = AppContext.getAuthContext();
  const navigate = useNavigate();
  const [performAction, setPerformAction] = useState(false);
  const [alert, setAlert] = useState({
    severity: '',
    title: '',
    message: '',
    show: false,
  });

  // Redirect if no jobName is provided
  useEffect(() => {
    if (!jobName) {
      setAlert({
        severity: 'error',
        title: 'Navigation Error',
        message: 'No job name provided. Redirecting to batch management.',
        show: true,
      });
      setTimeout(() => {
        navigate(RoutePathConstant.BATCH_MANAGEMENT);
      }, 2000);
    }
  }, [jobName, navigate]);

  const [formData, setFormData] = useState<Batch>(
    {
      countryCode: authContext.countryCode as string,
      jobName: '',
      interfaceName: '',
      jobType: '',
      jobTriggerType: '',
      active: '',
      createdBy: '',
      createdTimestamp: null,
      updatedBy: '',
      updatedTimestamp: null,
      executionSync: '',
      action: '',
      requestBy: '',
      status: ''
    });


  useEffect(() => {
    getJobDetails();
  }, []);

  const getJobDetails = () => {
    const requestPayload = {
      "pageNo": 1,
      "pageSize": 10,
      "searchCriteria": [
        {
          "key": "countryCode",
          "operation": "EQUAL",
          "value": authContext.countryCode
        }
        ,
        {
          "key": "jobName",
          "operation": "EQUAL",
          "value": jobName
        }
      ],
      "sortCriteria": [
        {
          "key": "createdTimestamp",
          "operation": "DESC"
        }
      ]
    }
    trackPromise(
      batchDetails(requestPayload)
        .then((value: any) => {
          if (value?.content) {
            setFormData(value.content[0])
          } else {
            setAlert({
              title: 'Get Batch Job Detail failed',
              message: 'Get batch Job Detail failed. Please contact system administrator',
              severity: 'error',
              show: true
            });
          }
        })
    ).catch((e: any) => {
      setAlert({
        title: 'Get Batch Job Detail failed',
        message: (e?.message !== null) ? e.message : 'Get batch Job Detail failed. Please contact system administrator',
        severity: 'error',
        show: true
      });
    });
  };

  const handleAction = (JobAction: string) => {
    setFormData({ ...formData, action: JobAction as string })
    setPerformAction(true);
  }

  useEffect(
    () => {
      if (performAction) {
        trackPromise(
          batchAction(formData).then((value: any) => {
            if (value) {
              setFormData(value)
              setAlert({
                title: 'Job action Success',
                message: 'User Job action Success ',
                severity: 'success',
                show: true
              });
            } else {
              setAlert({
                title: 'Job action failed',
                message: 'Job Action failed. Please contact system administrator',
                severity: 'error',
                show: true
              });
            }
          })
        ).catch((e: any) => {
          setAlert({
            title: 'Job Action failed',
            message: (e?.message !== null) ? e.message : 'Job Action failed. Please contact system administrator',
            severity: 'error',
            show: true
          });
        });
        setPerformAction(false);
      }
    }, [performAction]
  );


  const alertclose = () => {
    setAlert({ ...alert, show: false });
  }

  const handleFormCancel = () => {
    navigate(RoutePathConstant.BATCH_MANAGEMENT);
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant='h6' noWrap>
            Batch Job Details
          </Typography>
        </Grid>
        {alert?.show && <Grid item xs={12}>
          <Alert alertInfo={alert} onClose={alertclose} />
        </Grid>}
        <Grid item xs={3}>
          <TextField
            id='countryCode'
            label='Country Code'
            size='small'
            fullWidth
            value={formData?.countryCode}
            disabled
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            id='JobName'
            label='Job Name'
            value={formData?.jobName}
            size='small'
            fullWidth
            disabled
          />
        </Grid>
        <Grid item xs={6} />
        <Grid item xs={3}>
          <TextField
            id='interfaceName'
            label='Interface Name'
            value={formData?.interfaceName}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            id='jobType'
            label='Job Type'
            value={formData?.jobType}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={6} />
        <Grid item xs={3}>
          <TextField
            id='jobTriggerType'
            label='Job Trigger Type'
            value={formData?.jobTriggerType}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            id='status'
            label='status'
            value={formData?.active ? 'RUN' : 'HOLD'}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={6} />
        <Grid item xs={3}>
          <TextField
            id='createdBy'
            label='Created By'
            value={formData?.createdBy}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            id='Created On'
            label='Created On'
            value={formData?.createdTimestamp ? formatDate(formData?.createdTimestamp, 'MMM dd,yyyy hh:mm:ss a') : ''}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={6} />
        <Grid item xs={3}>
          <TextField
            id='Updated By'
            label='Updated By'
            value={formData?.updatedBy}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            id='UpdatedOn'
            label='UpdatedOn'
            value={formData?.updatedTimestamp ? formatDate(formData?.updatedTimestamp, 'MMM dd,yyyy hh:mm:ss a') : ''}
            size='small'
            fullWidth
          />
        </Grid>
        <Grid item xs={6} />
        <Grid item xs={1.5}>
          <Button
            fullWidth
            sx={{ m: 1, bgcolor: '#3f51b5' }}
            variant='contained'
            color='primary'
            onClick={() => handleAction(JobAction.TRIGGER)}
          >
            Trigger
          </Button>
        </Grid>
        <Grid item xs={1.5}>
          <Button fullWidth
            sx={{ m: 1, bgcolor: '#3f51b5' }}
            variant='contained'
            color='primary'
            onClick={() => handleAction(JobAction.ABORT)}>
            Abort
          </Button>
        </Grid>
        <Grid item xs={1.5}>
          <Button fullWidth
            sx={{ m: 1, bgcolor: '#3f51b5' }}
            variant='contained'
            color='primary'
            onClick={() => handleAction(JobAction.RELEASE)}>
            Release
          </Button>
        </Grid>
        <Grid item xs={1.5}>
          <Button fullWidth
            sx={{ m: 1, bgcolor: '#3f51b5' }}
            variant='contained'
            color='primary'
            onClick={() => handleAction(JobAction.HOLD)}>
            Hold
          </Button>
        </Grid>
        <Grid item xs={1.5}>
          <Button fullWidth
            sx={{ m: 1, bgcolor: '#3f51b5' }}
            variant='contained'
            color='primary'
            onClick={handleFormCancel}>
            Back
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BatchForm;
